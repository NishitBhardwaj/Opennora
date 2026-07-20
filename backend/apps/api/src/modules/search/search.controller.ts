import { Controller, Get, Query } from "@nestjs/common";
import { SearchService } from "./search.service";

@Controller("search")
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get("categories")
  categories() {
    return this.searchService.categories();
  }

  @Get()
  search(@Query("q") q = "", @Query("scope") scope?: "all" | "users" | "posts" | "hashtags") {
    return this.searchService.search(q, scope);
  }
}
