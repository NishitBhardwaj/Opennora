import { api } from "./api";
import type {
  Post,
  Comment,
  FeedResponse,
  Hashtag,
  Profile,
} from "@/types";

function token(): string | null {
  if (typeof window !== "undefined") return localStorage.getItem("onn.token");
  return null;
}

export const postsApi = {
  feed(cursor?: string) {
    const q = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return api.get<FeedResponse>(`/posts/feed${q}`, token());
  },
  explore(cursor?: string) {
    const q = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return api.get<FeedResponse>(`/posts/explore${q}`, token());
  },
  byUser(username: string, cursor?: string) {
    const q = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return api.get<FeedResponse>(`/posts/user/${username}${q}`, token());
  },
  get(id: string) {
    return api.get<Post>(`/posts/${id}`, token());
  },
  create(body: { content: string; visibility?: string; mediaIds?: string[] }) {
    return api.post<Post>("/posts", body, token());
  },
  update(id: string, content: string) {
    return api.patch<Post>(`/posts/${id}`, { content }, token());
  },
  remove(id: string) {
    return api.delete(`/posts/${id}`, token());
  },
  like(id: string) {
    return api.post(`/posts/${id}/like`, undefined, token());
  },
  unlike(id: string) {
    return api.delete(`/posts/${id}/like`, token());
  },
  save(id: string) {
    return api.post(`/posts/${id}/save`, undefined, token());
  },
  unsave(id: string) {
    return api.delete(`/posts/${id}/save`, token());
  },
  share(id: string, platform?: string) {
    const q = platform ? `?platform=${encodeURIComponent(platform)}` : "";
    return api.post(`/posts/${id}/share${q}`, undefined, token());
  },
};

export const commentsApi = {
  list(postId: string) {
    return api.get<Comment[]>(`/comments/post/${postId}`, token());
  },
  create(postId: string, content: string, parentCommentId?: string) {
    return api.post<Comment>(`/comments/post/${postId}`, { content, parentCommentId }, token());
  },
  update(id: string, content: string) {
    return api.put<Comment>(`/comments/${id}`, { content }, token());
  },
  remove(id: string) {
    return api.delete(`/comments/${id}`, token());
  },
  like(id: string) {
    return api.post(`/comments/${id}/like`, undefined, token());
  },
  unlike(id: string) {
    return api.delete(`/comments/${id}/like`, token());
  },
};

export const followsApi = {
  follow(username: string) {
    return api.post(`/follows/${username}`, undefined, token());
  },
  unfollow(username: string) {
    return api.delete(`/follows/${username}`, token());
  },
  status(username: string) {
    return api.get<{ following: boolean }>(`/follows/${username}/status`, token());
  },
  list(username: string, kind: "followers" | "following") {
    return api.get<Profile[]>(`/follows/${username}/${kind}`, token());
  },
  suggested() {
    return api.get<Profile[]>("/follows/suggested/for-you", token());
  },
};

export const hashtagsApi = {
  trending() {
    return api.get<Hashtag[]>("/hashtags/trending", token());
  },
  posts(tag: string, cursor?: string) {
    const q = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return api.get<{ tag: Hashtag; items: Post[]; nextCursor: string | null }>(
      `/hashtags/${tag}/posts${q}`,
      token(),
    );
  },
};

export const searchApi = {
  search(q: string, scope?: "all" | "users" | "posts" | "hashtags") {
    const params = new URLSearchParams({ q });
    if (scope) params.set("scope", scope);
    return api.get<{
      query: string;
      scope: string;
      users: Profile[];
      posts: Post[];
      hashtags: Hashtag[];
    }>(`/search?${params.toString()}`, token());
  },
};

export const bookmarksApi = {
  list(cursor?: string) {
    const q = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return api.get<FeedResponse>("/bookmarks", token());
  },
};

export const notificationsApi = {
  list() {
    return api.get<import("@/types").Notification[]>("/notifications", token());
  },
  markRead(id: string) {
    return api.patch(`/notifications/${id}/read`, undefined, token());
  },
  markAllRead() {
    return api.patch("/notifications/read/all", undefined, token());
  },
  remove(id: string) {
    return api.delete(`/notifications/${id}`, token());
  },
  seed() {
    return api.post("/notifications/seed", undefined, token());
  },
};

export const businessApi = {
  me() {
    return api.get<import("@/types").BusinessProfile>("/business/me", token());
  },
  profile(username: string) {
    return api.get<import("@/types").BusinessProfile>(`/business/profile/${username}`, token());
  },
  update(data: Record<string, unknown>) {
    return api.put("/business/me", data, token());
  },
  pages() {
    return api.get("/business/me/pages", token());
  },
  createPage(data: Record<string, unknown>) {
    return api.post("/business/pages", data, token());
  },
  requestVerification() {
    return api.post("/business/me/verify", {}, token());
  },
};

export const storesApi = {
  bySlug(slug: string) {
    return api.get<import("@/types").StoreReference>(`/stores/slug/${slug}`, token());
  },
  bySeller(sellerId: string) {
    return api.get<import("@/types").StoreReference>(`/seller/${sellerId}/store`, token());
  },
  status(sellerId: string) {
    return api.get<import("@/types").StoreFollowStatus>(`/stores/${sellerId}/status`, token());
  },
  follow(sellerId: string) {
    return api.post(`/stores/${sellerId}/follow`, undefined, token());
  },
  unfollow(sellerId: string) {
    return api.delete(`/stores/${sellerId}/follow`, token());
  },
  followers(sellerId: string) {
    return api.get<import("@/types").Profile[]>(`/stores/${sellerId}/followers`, token());
  },
};

export const productsApi = {
  reference(data: Record<string, unknown>) {
    return api.post<import("@/types").ProductReference>("/products/reference", data, token());
  },
  preview(productId: string) {
    return api.get<import("@/types").ProductReference>(`/products/${productId}/preview`, token());
  },
  tag(data: Record<string, unknown>) {
    return api.post<import("@/types").ProductTag>("/products/tag", data, token());
  },
  tags(kind: "post" | "reel" | "story", id: string) {
    return api.get<import("@/types").ProductTag[]>(`/products/${kind}/${id}/tags`, token());
  },
};

export const collectionsApi = {
  list(cursor?: string) {
    const q = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return api.get<{ items: import("@/types").Collection[]; nextCursor: string | null }>(
      `/product-collections${q}`,
      token(),
    );
  },
  create(data: Record<string, unknown>) {
    return api.post<import("@/types").Collection>("/product-collections", data, token());
  },
  addProduct(id: string, productRefId: string) {
    return api.post(`/product-collections/${id}/products`, { productRefId }, token());
  },
  removeProduct(id: string, productRefId: string) {
    return api.delete(`/product-collections/${id}/products/${productRefId}`, token());
  },
};

export const reviewsApi = {
  share(data: Record<string, unknown>) {
    return api.post("/reviews/share", data, token());
  },
  forProduct(productRefId: string) {
    return api.get(`/reviews/product/${productRefId}`, token());
  },
};

export const businessAnalyticsApi = {
  summary() {
    return api.get<import("@/types").AnalyticsSummary>("/business-analytics/summary", token());
  },
  record(data: Record<string, unknown>) {
    return api.post("/business-analytics", data, token());
  },
};

export const professionalApi = {
  me() {
    return api.get<import("@/types").ProfessionalProfile>("/professional/me", token());
  },
  byUsername(username: string) {
    return api.get<import("@/types").ProfessionalProfile>(`/professional/u/${username}`, token());
  },
  update(data: Record<string, unknown>) {
    return api.put<import("@/types").ProfessionalProfile>("/professional/me", data, token());
  },
  addExperience(data: Record<string, unknown>) {
    return api.post("/professional/me/experiences", data, token());
  },
  updateExperience(id: string, data: Record<string, unknown>) {
    return api.put(`/professional/me/experiences/${id}`, data, token());
  },
  removeExperience(id: string) {
    return api.delete(`/professional/me/experiences/${id}`, token());
  },
  addEducation(data: Record<string, unknown>) {
    return api.post("/professional/me/educations", data, token());
  },
  removeEducation(id: string) {
    return api.delete(`/professional/me/educations/${id}`, token());
  },
  addSkill(name: string) {
    return api.post("/professional/me/skills", { name }, token());
  },
  removeSkill(id: string) {
    return api.delete(`/professional/me/skills/${id}`, token());
  },
  endorseSkill(id: string) {
    return api.post(`/professional/me/skills/${id}/endorse`, undefined, token());
  },
  addCertification(data: Record<string, unknown>) {
    return api.post("/professional/me/certifications", data, token());
  },
  removeCertification(id: string) {
    return api.delete(`/professional/me/certifications/${id}`, token());
  },
  addLanguage(data: Record<string, unknown>) {
    return api.post("/professional/me/languages", data, token());
  },
  removeLanguage(id: string) {
    return api.delete(`/professional/me/languages/${id}`, token());
  },
  addPortfolio(data: Record<string, unknown>) {
    return api.post("/professional/me/portfolios", data, token());
  },
  removePortfolio(id: string) {
    return api.delete(`/professional/me/portfolios/${id}`, token());
  },
  createResume(data: { title: string; data: unknown }) {
    return api.post("/professional/me/resumes", data, token());
  },
  resumeByToken(tokenStr: string) {
    return api.get(`/professional/resumes/${tokenStr}`, token());
  },
  removeResume(id: string) {
    return api.delete(`/professional/me/resumes/${id}`, token());
  },
};

export const jobsApi = {
  list(query: { category?: string; remote?: boolean; q?: string; companyId?: string; cursor?: string } = {}) {
    const params = new URLSearchParams();
    if (query.category) params.set("category", query.category);
    if (query.remote) params.set("remote", "true");
    if (query.q) params.set("q", query.q);
    if (query.companyId) params.set("companyId", query.companyId);
    if (query.cursor) params.set("cursor", query.cursor);
    return api.get<{ items: import("@/types").Job[]; nextCursor: string | null }>(
      `/jobs?${params.toString()}`,
      token(),
    );
  },
  get(id: string) {
    return api.get<import("@/types").Job>(`/jobs/${id}`, token());
  },
  create(data: Record<string, unknown>) {
    return api.post<import("@/types").Job>("/jobs", data, token());
  },
  update(id: string, data: Record<string, unknown>) {
    return api.put(`/jobs/${id}`, data, token());
  },
  close(id: string) {
    return api.post(`/jobs/${id}/close`, undefined, token());
  },
  remove(id: string) {
    return api.delete(`/jobs/${id}`, token());
  },
  apply(id: string, data: { resumeId?: string; coverLetter?: string }) {
    return api.post(`/jobs/${id}/apply`, data, token());
  },
  applicationsForJob(id: string) {
    return api.get(`/jobs/${id}/applications`, token());
  },
  myApplications() {
    return api.get<import("@/types").Application[]>("/jobs/me/applications", token());
  },
  setApplicationStatus(applicationId: string, status: string) {
    return api.put(`/jobs/applications/${applicationId}/status`, { status }, token());
  },
};

export const companiesApi = {
  list(query: { industry?: string; q?: string } = {}) {
    const params = new URLSearchParams();
    if (query.industry) params.set("industry", query.industry);
    if (query.q) params.set("q", query.q);
    return api.get<import("@/types").CompanyPage[]>(`/companies?${params.toString()}`, token());
  },
  get(id: string) {
    return api.get<import("@/types").CompanyPage>(`/companies/${id}`, token());
  },
};

export const communitiesApi = {
  list(query: { category?: string; q?: string; cursor?: string } = {}) {
    const params = new URLSearchParams();
    if (query.category) params.set("category", query.category);
    if (query.q) params.set("q", query.q);
    if (query.cursor) params.set("cursor", query.cursor);
    return api.get<{ items: import("@/types").Community[]; nextCursor: string | null }>(
      `/communities?${params.toString()}`,
      token(),
    );
  },
  get(slug: string) {
    return api.get<import("@/types").Community>(`/communities/c/${slug}`, token());
  },
  create(data: Record<string, unknown>) {
    return api.post("/communities", data, token());
  },
  join(slug: string) {
    return api.post(`/communities/c/${slug}/join`, undefined, token());
  },
  leave(slug: string) {
    return api.post(`/communities/c/${slug}/leave`, undefined, token());
  },
  posts(slug: string, cursor?: string) {
    const q = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return api.get<{ items: import("@/types").CommunityPost[]; nextCursor: string | null }>(
      `/communities/c/${slug}/posts${q}`,
      token(),
    );
  },
  createPost(slug: string, data: { title?: string; content: string; flair?: string }) {
    return api.post(`/communities/c/${slug}/posts`, data, token());
  },
  votePost(postId: string, dir: 1 | -1) {
    return api.post(`/communities/c/x/posts/${postId}/vote`, { dir }, token());
  },
};

export const groupsApi = {
  list(query: { type?: string; q?: string } = {}) {
    const params = new URLSearchParams();
    if (query.type) params.set("type", query.type);
    if (query.q) params.set("q", query.q);
    return api.get<import("@/types").Group[]>(`/groups?${params.toString()}`, token());
  },
  get(slug: string) {
    return api.get<import("@/types").Group>(`/groups/g/${slug}`, token());
  },
  create(data: Record<string, unknown>) {
    return api.post("/groups", data, token());
  },
  join(slug: string) {
    return api.post(`/groups/g/${slug}/join`, undefined, token());
  },
  leave(slug: string) {
    return api.post(`/groups/g/${slug}/leave`, undefined, token());
  },
  posts(slug: string, cursor?: string) {
    const q = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return api.get<{ items: import("@/types").GroupPost[]; nextCursor: string | null }>(
      `/groups/g/${slug}/posts${q}`,
      token(),
    );
  },
  createPost(slug: string, data: { content: string }) {
    return api.post(`/groups/g/${slug}/posts`, data, token());
  },
};

export const forumsApi = {
  list(query: { category?: string; q?: string } = {}) {
    const params = new URLSearchParams();
    if (query.category) params.set("category", query.category);
    if (query.q) params.set("q", query.q);
    return api.get<import("@/types").Forum[]>(`/forums?${params.toString()}`, token());
  },
  get(slug: string) {
    return api.get<import("@/types").Forum>(`/forums/f/${slug}`, token());
  },
  create(data: Record<string, unknown>) {
    return api.post("/forums", data, token());
  },
  createThread(forumSlug: string, data: { title: string; content: string; tags?: string[] }) {
    return api.post(`/forums/f/${forumSlug}/threads`, data, token());
  },
  reply(threadId: string, content: string) {
    return api.post(`/forums/threads/${threadId}/replies`, { content }, token());
  },
  voteThread(threadId: string, dir: 1 | -1) {
    return api.post(`/forums/threads/${threadId}/vote`, { dir }, token());
  },
};

export const eventsApi = {
  list(query: { upcoming?: boolean; q?: string } = {}) {
    const params = new URLSearchParams();
    if (query.upcoming) params.set("upcoming", "true");
    if (query.q) params.set("q", query.q);
    return api.get<import("@/types").Event[]>(`/events?${params.toString()}`, token());
  },
  get(id: string) {
    return api.get<import("@/types").Event>(`/events/${id}`, token());
  },
  create(data: Record<string, unknown>) {
    return api.post("/events", data, token());
  },
  rsvp(id: string, status: string) {
    return api.post(`/events/${id}/rsvp`, { status }, token());
  },
};

export const creatorApi = {
  summary() {
    return api.get<import("@/types").CreatorAnalyticsSummary>("/creator/analytics", token());
  },
  record(metrics: Record<string, unknown>) {
    return api.post("/creator/analytics", { metrics }, token());
  },
};
