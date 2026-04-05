export interface Pagination {
    current_page: number;
    per_page: number;
    total_item: number;
    total_page: number;
    has_next: boolean;
    has_prev: boolean;
};

export interface Pageable<T> {
    data: T;
    pagination: Pagination;
}