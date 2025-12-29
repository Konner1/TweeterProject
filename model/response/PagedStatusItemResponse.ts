import type { Status } from "../domain/Status";
import { StatusDto } from "../dto/StatusDto";

export interface PagedStatusItemResponse {
  success: boolean;
  message: string | null;
  items: StatusDto[];
  hasMore: boolean;
}