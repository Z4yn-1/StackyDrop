from django.shortcuts import render
from rest_framework import generics, permissions
from rest_framework.permissions import AllowAny, IsAdminUser
from .models import Category, Product, ProductImage, Wishlist
from rest_framework.response import Response
from .serializers import (
    CategorySerializer,
    ProductSerializer,
    ProductImageSerializer,
    ProductImageUploadSerializer,
    WishlistSerializer
)
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .pagination import ProductCursorPagination

# Create your views here.

class CategoryListCreateView(generics.ListCreateAPIView):
    queryset = Category.objects.all().order_by('-created_at')
    serializer_class = CategorySerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_permissions(self):
        # ONLY admin can POST (create)
        if self.request.method == "POST":
            return [IsAdminUser()]

        # ANYONE can GET (list)
        return [AllowAny()]
    
    
class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    lookup_field = "slug"
    parser_classes = [MultiPartParser, FormParser]
    
    def get_permissions(self):
        # Only admin can UPDATE or DELETE
        if self.request.method in ["PUT", "PATCH", "DELETE"]:
            return [IsAdminUser()]
        return [AllowAny()]
    
    
class ProductListCreateView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer
    pagination_class = ProductCursorPagination
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        queryset = super().get_queryset()

        category_slug = self.request.query_params.get('category')
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)

        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(name__icontains=search)

        min_price = self.request.query_params.get('min')
        max_price = self.request.query_params.get('max')

        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        active = self.request.query_params.get('active')
        if active == "true":
            queryset = queryset.filter(is_active=True)

        return queryset

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["request"] = self.request
        return context

    # ⭐ IMPORTANT — create product + images together
    def perform_create(self, serializer):
        product = serializer.save()

        images = self.request.FILES.getlist("images")

        for img in images:
            ProductImage.objects.create(product=product, image=img)

        return product

    
    
class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    lookup_field = 'slug'
    parser_classes = [MultiPartParser, FormParser]

    def get_permissions(self):
        if self.request.method in ["PUT", "PATCH", "DELETE"]:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["request"] = self.request
        return context

    # ⭐ allow PARTIAL update always
    def update(self, request, *args, **kwargs):
        kwargs["partial"] = True
        return super().update(request, *args, **kwargs)

    # ⭐ handle image uploads during update
    def perform_update(self, serializer):
        product = serializer.save()

        # accept "images" or "new_images" from frontend
        images = (
            self.request.FILES.getlist("images")
            or self.request.FILES.getlist("new_images")
        )

        for img in images:
            ProductImage.objects.create(product=product, image=img)

        return product




# -------------------------
#  MULTIPLE IMAGE UPLOAD
# -------------------------

class ProductImageUploadView(generics.CreateAPIView):
    queryset = ProductImage.objects.all()
    serializer_class = ProductImageUploadSerializer
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, *args, **kwargs):
        product_id = request.data.get("product")

        if not product_id:
            return Response({"error": "Product ID is required"}, status=400)

        images = request.FILES.getlist("image")

        if len(images) == 0:
            return Response({"error": "No images uploaded"}, status=400)

        created_images = []

        for img in images:
            serializer = ProductImageUploadSerializer(
                data={"product": product_id, "image": img}
            )
            serializer.is_valid(raise_exception=True)
            serializer.save()
            created_images.append(serializer.data)

        return Response(
            {"message": "Images uploaded successfully", "images": created_images},
            status=201
        )



# -------------------------
# Wishlist endpoints
# -------------------------
class WishlistListCreateView(generics.ListCreateAPIView):
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user).select_related('product').order_by('-created_at')

    def perform_create(self, serializer):
        # expects 'product' id in payload
        product = serializer.validated_data.get('product')
        if Wishlist.objects.filter(user=self.request.user, product=product).exists():
            raise serializers.ValidationError({"detail": "Already in wishlist"})
        serializer.save(user=self.request.user)


class WishlistDestroyView(generics.DestroyAPIView):
    queryset = Wishlist.objects.all()
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        obj = super().get_object()
        # restrict deletion to owner only
        if obj.user != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You cannot delete this wishlist entry.")
        return obj
