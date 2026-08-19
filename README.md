# Lightspeed Saber Captains

Frontend for `captains.saber-sport.com` — lets team captains request access, manage their team roster, and exposes a public team leaderboard. See `../plans/captains-portal-plan.md` for the full design.

## Development

```
npm install
cp .env.example .env   # fill in Auth0 domain/client id (shared with the other saber-sport portals)
npm run dev
```

## Deploy

```
npm run deploy-prod
```

Infra (S3 + CloudFront + ACM) is provisioned via Terraform in `terraform/`, independent of `sabersport-infrastructure`.
