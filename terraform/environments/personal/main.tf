locals {
  aws_account_id = "617158832359"
  stage          = "test"
}

data "aws_acm_certificate" "sabersport_subdomain_wildcard" {
  domain   = "*.saber-sport.com"
  statuses = ["ISSUED"]
  most_recent = true
}

module "captains_site" {
  source              = "../../modules/static_site"
  stage               = "${local.stage}"
  aws_account_id      = "${local.aws_account_id}"
  site_domain         = "${local.stage}-captains.saber-sport.com"
  site_name           = "captains"
  acm_certificate_arn = "${data.aws_acm_certificate.sabersport_subdomain_wildcard.arn}"

  # we use clientside routing, so ALL paths should go to index.html
  # We accomplish this by ignoring 404s and redirecting to index
  ignore_not_found = "true"

  error_page = "/index.html"
}
