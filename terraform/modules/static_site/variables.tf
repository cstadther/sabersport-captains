variable "stage" {}
variable "aws_account_id" {}
variable "site_domain" {}
variable "site_name" {}
variable "acm_certificate_arn" {}
variable "production_distribution" {
  default = "false"
}
variable "global" {
  default = "false"
}
variable "error_page" {
  default = "/error.html"
}
variable "ignore_not_found" {
  default = "false"
}

variable "deployment_role_name" {
  description =  "Optional Role Name to allow deployments"
  default = ""
}

locals {
  tags = {
    Terraformed = "Y"
    TF_Module = "static_site"
    TF_Repo = "sabersport-captains"
  }
}
