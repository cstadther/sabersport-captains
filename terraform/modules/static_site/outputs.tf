output "content_s3_bucket_arn" {
  value = "${aws_s3_bucket.site_content.arn}"
}
output "content_s3_bucket_id" {
  value = "${aws_s3_bucket.site_content.id}"
}
output "cloudfront_domain_name" {
  value = "${aws_cloudfront_distribution.distribution.domain_name}"
}
output "cloudfront_zone_id" {
  value = "${aws_cloudfront_distribution.distribution.hosted_zone_id}"
}
output "cloundfront_arn" {
  value = "${aws_cloudfront_distribution.distribution.arn}"
}
output "domain_name" {
  value = "${var.site_domain}"
}
