import * as migration_20261006_055302_baseline from './20261006_055302_baseline';
import * as migration_20261006_063505_sessions_and_cart_invariants from './20261006_063505_sessions_and_cart_invariants';
import * as migration_20261006_064405_rate_limits from './20261006_064405_rate_limits';
import * as migration_20261021_090246_checkout from './20261021_090246_checkout';
import * as migration_20261021_091444_sell_online from './20261021_091444_sell_online';
import * as migration_20261021_094910_coupon_rules from './20261021_094910_coupon_rules';
import * as migration_20261021_100646_content_pages from './20261021_100646_content_pages';
import * as migration_20261021_101913_product_tabs from './20261021_101913_product_tabs';
import * as migration_20261021_112739_customer_reviews from './20261021_112739_customer_reviews';
import * as migration_20261023_042948_payload_3_91_upgrade from './20261023_042948_payload_3_91_upgrade';
import * as migration_20261023_043644_order_cancel_reason from './20261023_043644_order_cancel_reason';
import * as migration_20261023_051903_staff_audit_log from './20261023_051903_staff_audit_log';
import * as migration_20261023_060455_staff_roles from './20261023_060455_staff_roles';
import * as migration_20261023_065728_product_360_view from './20261023_065728_product_360_view';
import * as migration_20261023_084941_product_3d_model from './20261023_084941_product_3d_model';
import * as migration_20261026_084712_product_drafts from './20261026_084712_product_drafts';
import * as migration_20261027_091528_collection_showcase_video from './20261027_091528_collection_showcase_video';
import * as migration_20261028_092431_invoice_seller_details from './20261028_092431_invoice_seller_details';
import * as migration_20261103_061727_product_enquiries from './20261103_061727_product_enquiries';
import * as migration_20261104_063240_page_views from './20261104_063240_page_views';
import * as migration_20261104_065001_review_photos from './20261104_065001_review_photos';
import * as migration_20261104_075401_product_past_sales from './20261104_075401_product_past_sales';
import * as migration_20261105_053203_product_content_sections from './20261105_053203_product_content_sections';
import * as migration_20261110_085655_offer_lines_link_countdown from './20261110_085655_offer_lines_link_countdown';
import * as migration_20261126_114958_promo_banners from './20261126_114958_promo_banners';
import * as migration_20261203_063224_product_free_delivery from './20261203_063224_product_free_delivery';
import * as migration_20261208_052231_category_mobile_banner from './20261208_052231_category_mobile_banner';

export const migrations = [
  {
    up: migration_20261006_055302_baseline.up,
    down: migration_20261006_055302_baseline.down,
    name: '20261006_055302_baseline',
  },
  {
    up: migration_20261006_063505_sessions_and_cart_invariants.up,
    down: migration_20261006_063505_sessions_and_cart_invariants.down,
    name: '20261006_063505_sessions_and_cart_invariants',
  },
  {
    up: migration_20261006_064405_rate_limits.up,
    down: migration_20261006_064405_rate_limits.down,
    name: '20261006_064405_rate_limits',
  },
  {
    up: migration_20261021_090246_checkout.up,
    down: migration_20261021_090246_checkout.down,
    name: '20261021_090246_checkout',
  },
  {
    up: migration_20261021_091444_sell_online.up,
    down: migration_20261021_091444_sell_online.down,
    name: '20261021_091444_sell_online',
  },
  {
    up: migration_20261021_094910_coupon_rules.up,
    down: migration_20261021_094910_coupon_rules.down,
    name: '20261021_094910_coupon_rules',
  },
  {
    up: migration_20261021_100646_content_pages.up,
    down: migration_20261021_100646_content_pages.down,
    name: '20261021_100646_content_pages',
  },
  {
    up: migration_20261021_101913_product_tabs.up,
    down: migration_20261021_101913_product_tabs.down,
    name: '20261021_101913_product_tabs',
  },
  {
    up: migration_20261021_112739_customer_reviews.up,
    down: migration_20261021_112739_customer_reviews.down,
    name: '20261021_112739_customer_reviews',
  },
  {
    up: migration_20261023_042948_payload_3_91_upgrade.up,
    down: migration_20261023_042948_payload_3_91_upgrade.down,
    name: '20261023_042948_payload_3_91_upgrade',
  },
  {
    up: migration_20261023_043644_order_cancel_reason.up,
    down: migration_20261023_043644_order_cancel_reason.down,
    name: '20261023_043644_order_cancel_reason',
  },
  {
    up: migration_20261023_051903_staff_audit_log.up,
    down: migration_20261023_051903_staff_audit_log.down,
    name: '20261023_051903_staff_audit_log',
  },
  {
    up: migration_20261023_060455_staff_roles.up,
    down: migration_20261023_060455_staff_roles.down,
    name: '20261023_060455_staff_roles',
  },
  {
    up: migration_20261023_065728_product_360_view.up,
    down: migration_20261023_065728_product_360_view.down,
    name: '20261023_065728_product_360_view',
  },
  {
    up: migration_20261023_084941_product_3d_model.up,
    down: migration_20261023_084941_product_3d_model.down,
    name: '20261023_084941_product_3d_model',
  },
  {
    up: migration_20261026_084712_product_drafts.up,
    down: migration_20261026_084712_product_drafts.down,
    name: '20261026_084712_product_drafts',
  },
  {
    up: migration_20261027_091528_collection_showcase_video.up,
    down: migration_20261027_091528_collection_showcase_video.down,
    name: '20261027_091528_collection_showcase_video',
  },
  {
    up: migration_20261028_092431_invoice_seller_details.up,
    down: migration_20261028_092431_invoice_seller_details.down,
    name: '20261028_092431_invoice_seller_details',
  },
  {
    up: migration_20261103_061727_product_enquiries.up,
    down: migration_20261103_061727_product_enquiries.down,
    name: '20261103_061727_product_enquiries',
  },
  {
    up: migration_20261104_063240_page_views.up,
    down: migration_20261104_063240_page_views.down,
    name: '20261104_063240_page_views',
  },
  {
    up: migration_20261104_065001_review_photos.up,
    down: migration_20261104_065001_review_photos.down,
    name: '20261104_065001_review_photos',
  },
  {
    up: migration_20261104_075401_product_past_sales.up,
    down: migration_20261104_075401_product_past_sales.down,
    name: '20261104_075401_product_past_sales',
  },
  {
    up: migration_20261105_053203_product_content_sections.up,
    down: migration_20261105_053203_product_content_sections.down,
    name: '20261105_053203_product_content_sections',
  },
  {
    up: migration_20261110_085655_offer_lines_link_countdown.up,
    down: migration_20261110_085655_offer_lines_link_countdown.down,
    name: '20261110_085655_offer_lines_link_countdown',
  },
  {
    up: migration_20261126_114958_promo_banners.up,
    down: migration_20261126_114958_promo_banners.down,
    name: '20261126_114958_promo_banners',
  },
  {
    up: migration_20261203_063224_product_free_delivery.up,
    down: migration_20261203_063224_product_free_delivery.down,
    name: '20261203_063224_product_free_delivery',
  },
  {
    up: migration_20261208_052231_category_mobile_banner.up,
    down: migration_20261208_052231_category_mobile_banner.down,
    name: '20261208_052231_category_mobile_banner'
  },
];
