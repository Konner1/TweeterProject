export interface DataPage<T, K = string> {
    values: T[];
    lastKey: K | undefined;
}