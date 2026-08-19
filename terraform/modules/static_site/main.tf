resource "aws_s3_bucket" "site_content" {
  bucket  = "${var.site_domain}"
}

# resource "aws_s3_bucket_acl" "site_content_acl" {
#   bucket = aws_s3_bucket.site_content.id
#   acl    = "public-read"
# }

resource "aws_s3_bucket_versioning" "site_content_versioning" {
  bucket = aws_s3_bucket.site_content.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_website_configuration" "site_content_website" {
  bucket = aws_s3_bucket.site_content.bucket

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "index.html"
  }
}

resource "aws_cloudfront_origin_access_identity" "origin_access_identity" {
  comment = "Access Identity For: ${var.site_domain}"
}

data "aws_iam_policy_document" "s3_policy" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site_content.arn}/*"]

    principals {
      type        = "AWS"
      identifiers = [aws_cloudfront_origin_access_identity.origin_access_identity.iam_arn]
    }
  }

  statement {
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.site_content.arn]

    principals {
      type        = "AWS"
      identifiers = [aws_cloudfront_origin_access_identity.origin_access_identity.iam_arn]
    }
  }
}

resource "aws_s3_bucket_policy" "anonymous_access" {
  bucket = aws_s3_bucket.site_content.id
  policy = data.aws_iam_policy_document.s3_policy.json
}

# resource "aws_s3_bucket_policy" "anonymous_access" {
#   bucket = "${aws_s3_bucket.site_content.id}"

#   policy = <<EOF
# {
#   "Version": "2012-10-17",
#   "Statement": [
#     {
#       "Sid": "AddPerm",
#       "Action": ["s3:GetObject"],
#       "Principal": "*",
#       "Effect": "Allow",
#       "Resource": ["${aws_s3_bucket.site_content.arn}/*"]
#     }
#   ]
# }
# EOF
# }

resource "aws_cloudfront_distribution" "distribution" {
  origin {
    domain_name = "${aws_s3_bucket.site_content.bucket_domain_name}"
    origin_id   = "S3-${aws_s3_bucket.site_content.id}"

    s3_origin_config {
      origin_access_identity = aws_cloudfront_origin_access_identity.origin_access_identity.cloudfront_access_identity_path
    }
  }

  # If we use clientside routing, ALL paths should go to index.html
  # We accomplish this by changing any 404 to a 200 and redirecting
  custom_error_response {
    error_code = 404
    response_code = "${var.ignore_not_found == "true" ? 200 : 404}"
    response_page_path = "${var.error_page}"
  }

  enabled             = true
  is_ipv6_enabled     = true
  default_root_object = "index.html"

  aliases = ["${aws_s3_bucket.site_content.id}"]

  default_cache_behavior {
    allowed_methods  = ["GET", "HEAD", "OPTIONS"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "S3-${aws_s3_bucket.site_content.id}"

    forwarded_values {
      query_string = false

      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = "${var.production_distribution == "true" ? 3600 : 0}"
    max_ttl                = "${var.production_distribution == "true" ? 86400 : 30}"
  }

  price_class = "${var.global == "true" ? "PriceClass_All" : "PriceClass_100"}"

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  tags = "${local.tags}"

  viewer_certificate {
    acm_certificate_arn = "${var.acm_certificate_arn}"
    ssl_support_method = "sni-only"
    minimum_protocol_version = "TLSv1"
  }
}

resource "aws_s3_bucket_cors_configuration" "cors_setup" {
  bucket = aws_s3_bucket.site_content.id

  cors_rule {
    allowed_methods = ["GET"]
    allowed_origins = ["*"]
  }
}
