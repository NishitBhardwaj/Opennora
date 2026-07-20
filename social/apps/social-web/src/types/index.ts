export type ThemeMode = "light" | "dark" | "system";

export interface AuthUser {
  id: string;
  email: string;
  username?: string;
  role: "CUSTOMER" | "SELLER" | "ADMIN" | "STAFF";
}

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  verified: boolean;
  location: string | null;
  website: string | null;
}

export interface UserSettings {
  id: string;
  userId: string;
  theme: ThemeMode;
  language: string;
  privacy: Record<string, unknown>;
  notifications: Record<string, unknown>;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  category: "SYSTEM" | "SOCIAL" | "MARKETPLACE" | "JOBS";
  title: string;
  body: string | null;
  read: boolean;
  actionUrl: string | null;
  createdAt: string;
}

export interface AppModule {
  key: string;
  label: string;
  href: string;
  description: string;
  icon: "social" | "marketplace" | "jobs" | "creator" | "business" | "ai";
}

export interface MediaAsset {
  id: string;
  url: string;
  type: string;
  width: number | null;
  height: number | null;
}

export interface PostMedia {
  id: string;
  type: string;
  sortOrder: number;
  media: MediaAsset;
}

export interface PostUser {
  id: string;
  profile: Profile | null;
}

export interface Post {
  id: string;
  userId: string;
  content: string | null;
  visibility: string;
  productRef: string | null;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  createdAt: string;
  updatedAt: string;
  user: PostUser;
  media: PostMedia[];
  liked?: boolean;
  saved?: boolean;
  productTags?: ProductTag[];
}

export interface CommentUser {
  id: string;
  profile: Profile | null;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  parentCommentId: string | null;
  content: string;
  likeCount: number;
  createdAt: string;
  updatedAt: string;
  user: CommentUser;
  likes: { userId: string }[];
  replies: Comment[];
  _count?: { likes: number };
}

export interface Hashtag {
  id: string;
  tag: string;
  postCount: number;
}

export interface FeedResponse {
  items: Post[];
  nextCursor: string | null;
}

export interface ProductReference {
  id: string;
  productId: string;
  name: string;
  slug: string | null;
  price: number;
  currency: string;
  imageUrl: string | null;
  sellerId: string;
  sellerName: string | null;
  rating: number;
  reviewCount: number;
}

export interface ProductTag {
  id: string;
  productRefId: string;
  productRef: ProductReference;
  postId?: string;
  reelId?: string;
  storyId?: string;
  posX: number;
  posY: number;
}

export interface StoreReference {
  id: string;
  sellerId: string;
  storeName: string;
  slug: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  about: string | null;
  followerCount: number;
}

export interface BusinessProfile {
  id: string;
  userId: string;
  accountType: "PERSONAL" | "CREATOR" | "BUSINESS" | "ORGANIZATION";
  sellerId: string | null;
  bio: string | null;
  website: string | null;
  verifiedStatus: "UNVERIFIED" | "PENDING" | "VERIFIED" | "PREMIUM";
  pages: BusinessPage[];
  companyPages: CompanyPage[];
}

export interface BusinessPage {
  id: string;
  name: string;
  about: string | null;
  website: string | null;
  location: string | null;
  verified: boolean;
  followersCount: number;
}

export interface CompanyPage {
  id: string;
  name: string;
  about: string | null;
  industry: string | null;
  location: string | null;
  verified: boolean;
}

export interface Collection {
  id: string;
  name: string;
  description: string | null;
  coverColor: string | null;
  isPublic: boolean;
  products: { productRef: ProductReference }[];
}

export interface StoreFollowStatus {
  following: boolean;
}

export interface AnalyticsSummary {
  totals: Record<string, number>;
  recent: unknown[];
}

// --- Phase 5: Professional / Jobs / Communities / Creator ---

export interface Experience {
  id: string;
  title: string;
  company: string;
  employmentType: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
  description: string | null;
}

export interface Education {
  id: string;
  school: string;
  degree: string | null;
  fieldOfStudy: string | null;
  startDate: string;
  endDate: string | null;
}

export interface Skill {
  id: string;
  name: string;
  endorsements: number;
}

export interface Certification {
  id: string;
  name: string;
  authority: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  credentialUrl: string | null;
}

export interface Language {
  id: string;
  name: string;
  proficiency: string | null;
}

export interface Portfolio {
  id: string;
  title: string;
  summary: string | null;
  mediaUrl: string | null;
  projectUrl: string | null;
  productRef: ProductReference | null;
}

export interface Resume {
  id: string;
  title: string;
  data: Record<string, unknown>;
  shareToken: string | null;
}

export interface ProfessionalProfile {
  id: string;
  headline: string | null;
  about: string | null;
  location: string | null;
  openToWork: boolean;
  resumePrivacy: string;
  experiences: Experience[];
  educations: Education[];
  skills: Skill[];
  certifications: Certification[];
  languages: Language[];
  portfolios: Portfolio[];
  resumes: Resume[];
}

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string | null;
  location: string | null;
  remote: boolean;
  employmentType: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string;
  status: string;
  company: CompanyPage | null;
  poster: { id: string; profile: Profile | null };
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  applicantId: string;
  coverLetter: string | null;
  status: string;
  createdAt: string;
  job: Job & { company: CompanyPage | null };
  applicant: { id: string; profile: Profile | null };
}

export interface CommunityPost {
  id: string;
  communityId: string;
  authorId: string;
  title: string | null;
  content: string;
  flair: string | null;
  pinned: boolean;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  author: { id: string; profile: Profile | null };
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string | null;
  rules: unknown;
  isPrivate: boolean;
  createdBy: { id: string; profile: Profile | null };
  members: { user: { id: string; profile: Profile | null } }[];
  _count: { members: number; posts: number };
}

export interface GroupPost {
  id: string;
  groupId: string;
  authorId: string;
  content: string;
  pinned: boolean;
  createdAt: string;
  author: { id: string; profile: Profile | null };
}

export interface Group {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  type: string;
  createdBy: { id: string; profile: Profile | null };
  members: { user: { id: string; profile: Profile | null } }[];
  _count: { members: number; posts: number; events: number };
}

export interface ForumThread {
  id: string;
  forumId: string;
  title: string;
  content: string;
  tags: string[] | null;
  pinned: boolean;
  upvotes: number;
  createdAt: string;
  author: { id: string; profile: Profile | null };
  _count: { replies: number };
}

export interface Forum {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string | null;
  threads: ForumThread[];
}

export interface EventAttendee {
  id: string;
  status: string;
  user: { id: string; profile: Profile | null };
}

export interface Event {
  id: string;
  title: string;
  description: string | null;
  startsAt: string;
  endsAt: string | null;
  online: boolean;
  venue: string | null;
  onlineLink: string | null;
  group: Group | null;
  company: CompanyPage | null;
  createdBy: { id: string; profile: Profile | null };
  attendees: EventAttendee[];
  _count: { attendees: number };
}

export interface CreatorAnalyticsSummary {
  latest: Record<string, number>;
  totals: Record<string, number>;
  series: { date: string; metrics: Record<string, number> }[];
}
