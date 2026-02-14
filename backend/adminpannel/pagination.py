from rest_framework.pagination import CursorPagination

class ProductCursorPagination(CursorPagination):
    page_size = 10
    ordering = '-created_at'  # must match queryset ordering
    cursor_query_param = 'cursor'
