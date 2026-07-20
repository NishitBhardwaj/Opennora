import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { SellersModule } from "./modules/sellers/sellers.module";
import { ProductsModule } from "./modules/products/products.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { CouponsModule } from "./modules/coupons/coupons.module";
import { ReviewsModule } from "./modules/reviews/reviews.module";
import { AdminModule } from "./modules/admin/admin.module";
import { InventoryModule } from "./modules/inventory/inventory.module";
import { ShippingModule } from "./modules/shipping/shipping.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { AiModule } from "./modules/ai/ai.module";
import { SearchModule } from "./modules/search/search.module";
import { MarketingModule } from "./modules/marketing/marketing.module";
import { CommunicationModule } from "./modules/communication/communication.module";
import { I18nModule } from "./modules/i18n/i18n.module";
import { LogisticsModule } from "./modules/logistics/logistics.module";
import { CommerceModule } from "./modules/commerce/commerce.module";
import { PlatformModule } from "./modules/platform/platform.module";
import { ProfilesModule } from "./modules/profiles/profiles.module";
import { SettingsModule } from "./modules/settings/settings.module";
import { MediaModule } from "./modules/media/media.module";
import { PostsModule } from "./modules/posts/posts.module";
import { FollowsModule } from "./modules/follows/follows.module";
import { LikesModule } from "./modules/likes/likes.module";
import { CommentsModule } from "./modules/comments/comments.module";
import { BookmarksModule } from "./modules/bookmarks/bookmarks.module";
import { SharesModule } from "./modules/shares/shares.module";
import { HashtagsModule } from "./modules/hashtags/hashtags.module";
import { RealtimeModule } from "./modules/realtime/realtime.module";
import { StoriesModule } from "./modules/stories/stories.module";
import { BusinessModule } from "./modules/business/business.module";
import { StoresModule } from "./modules/stores/stores.module";
import { ProductTagsModule } from "./modules/product-tags/product-tags.module";
import { ProductCollectionsModule } from "./modules/product-collections/product-collections.module";
import { ReviewsShareModule } from "./modules/reviews-share/reviews-share.module";
import { BusinessAnalyticsModule } from "./modules/business-analytics/business-analytics.module";
import { ProfessionalModule } from "./modules/professional/professional.module";
import { JobsModule } from "./modules/jobs/jobs.module";
import { CommunitiesModule } from "./modules/communities/communities.module";
import { CreatorModule } from "./modules/creator/creator.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    UsersModule,
    SellersModule,
    ProductsModule,
    OrdersModule,
    CategoriesModule,
    CouponsModule,
    ReviewsModule,
    AdminModule,
    InventoryModule,
    ShippingModule,
    NotificationsModule,
    AiModule,
    SearchModule,
    MarketingModule,
    CommunicationModule,
    I18nModule,
    LogisticsModule,
    CommerceModule,
    PlatformModule,
    ProfilesModule,
    SettingsModule,
    MediaModule,
    PostsModule,
    FollowsModule,
    LikesModule,
    CommentsModule,
    BookmarksModule,
    SharesModule,
    HashtagsModule,
    RealtimeModule,
    StoriesModule,
    BusinessModule,
    StoresModule,
    ProductTagsModule,
    ProductCollectionsModule,
    ReviewsShareModule,
    BusinessAnalyticsModule,
    ProfessionalModule,
    JobsModule,
    CommunitiesModule,
    CreatorModule,
  ],
})
export class AppModule {}
