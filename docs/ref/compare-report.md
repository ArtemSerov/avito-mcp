# Comparison: avito-mcp vs Avito catalog

Schema source: MissiaL/avito-api snapshot **03.10.2026**.
Live section list: `/web/1/openapi/list` captured **28.11.2026** (28 slugs) before IP block.
Also cross-checked accounts-hierarchy against live page (checkAhUserV2, getAhInfoV1).

## Summary
- Fork ops: **138**
- Catalog snapshot ops: **256**
- In catalog, missing in fork: **118**
- In fork, missing in snapshot: **0**
- New methods on already-known paths: **0**
- Brand-new path+method: **118**

## Live catalog sections vs fork

|Slug|In fork|File|
|---|---|---|
|accounts-hierarchy|yes|account-hierarchy.json|
|ads|**NO**|-|
|auction|yes|cpa-auction.json|
|auth|yes|authorization.json|
|autoload|yes|autoload.json|
|autostrategy|**NO**|-|
|autoteka|**NO**|-|
|avito-promo|**NO**|-|
|calltracking|yes|calltracking.json|
|carservice|**NO**|-|
|cpa|yes|cpa.json|
|cpxpromo|yes|cpa-target-action.json|
|delivery-sandbox|yes|delivery.json|
|digital-goods|**NO**|-|
|item|yes|items.json|
|job|**NO**|-|
|messenger|yes|messenger.json|
|order-management|yes|orders.json|
|promotion|yes|promotion.json|
|ratings|yes|reviews.json|
|realty-reports|**NO**|-|
|rkf|**NO**|-|
|sbc-gateway|yes|messenger-discounts.json|
|stock-management|yes|stock-management.json|
|str|**NO**|-|
|tariff-composition|yes|tariffs.json|
|trxpromo|yes|trxpromo.json|
|user|yes|user.json|

### Not bundled in fork
- ads
- autostrategy
- autoteka
- avito-promo
- carservice
- digital-goods
- job
- realty-reports
- rkf
- str

## New methods on paths fork already has
(none)

## Present in fork but absent from snapshot 03.10
(none)

## Missing catalog ops by path root
- autoteka: 26
- job: 25
- ads: 24
- digital-goods: 9
- api: 9
- autostrategy: 7
- realty: 6
- autoload: 5
- agency: 3
- checkAhUserV2: 1
- getAhInfoV1: 1
- core: 1
- promotion: 1

## All missing catalog ops
- DELETE /ads/v1/account/{accountID}/delete-user/{userID}
- DELETE /digital-goods/v1/webhook
- DELETE /job/v1/applications/webhook
- GET /ads/v1/account/{accountID}
- GET /ads/v1/account/{accountID}/balance
- GET /ads/v1/account/{accountID}/children
- GET /ads/v1/account/{accountID}/children-with-balances
- GET /ads/v1/account/{accountID}/users
- GET /agency/transactions
- GET /agency/transactions/{transaction_id}
- GET /api/1/agency/finances/balance
- GET /api/1/partner/tariff/info
- GET /autoload/v4/uploads
- GET /autoload/v4/uploads/current
- GET /autoload/v4/uploads/current/items
- GET /autoload/v4/uploads/last_successful
- GET /autoload/v4/uploads/last_successful/items
- GET /autoteka/v1/monitoring/get-reg-actions/
- GET /autoteka/v1/packages/active_package
- GET /autoteka/v1/previews/{previewId}
- GET /autoteka/v1/reports/list/
- GET /autoteka/v1/reports/{report_id}
- GET /autoteka/v1/scoring/{scoring_id}
- GET /autoteka/v1/specifications/specification/{specificationID}
- GET /autoteka/v1/teasers/{teaser_id}
- GET /checkAhUserV2
- GET /digital-goods/v1/orders
- GET /digital-goods/v1/orders/{order_id}
- GET /digital-goods/v1/orders/{order_id}/history
- GET /getAhInfoV1
- GET /job/v1/applications/get_ids
- GET /job/v1/applications/get_states
- GET /job/v1/applications/webhook
- GET /job/v1/applications/webhooks
- GET /job/v1/resumes/
- GET /job/v1/resumes/{resume_id}/contacts/
- GET /job/v2/resumes/{resume_id}
- GET /job/v2/vacancies
- GET /job/v2/vacancies/{vacancy_id}
- GET /job/v2/vacancy/dict
- GET /job/v2/vacancy/dict/{dictionary_id}
- GET /realty/v1/accounts/{user_id}/items/{item_id}/bookings
- GET /realty/v1/marketPriceCorrespondence/{itemId}/{price}
- POST /ads/v1/account/{accountID}
- POST /ads/v1/account/{accountID}/add-user
- POST /ads/v1/account/{accountID}/advertisers
- POST /ads/v1/account/{accountID}/bonus-transfer
- POST /ads/v1/account/{accountID}/campaigns
- POST /ads/v1/account/{accountID}/campaigns/{campaignID}/creatives/stats
- POST /ads/v1/account/{accountID}/campaigns/{campaignID}/groups/stats
- POST /ads/v1/account/{accountID}/campaigns/{campaignID}/stats
- POST /ads/v1/account/{accountID}/contracts
- POST /ads/v1/account/{accountID}/create-advertiser
- POST /ads/v1/account/{accountID}/create-contract
- POST /ads/v1/account/{accountID}/create-nonpayer-child-account
- POST /ads/v1/account/{accountID}/creatives
- POST /ads/v1/account/{accountID}/funds-transfer
- POST /ads/v1/account/{accountID}/group/{groupID}/change-budget
- POST /ads/v1/account/{accountID}/group/{groupID}/change-price
- POST /ads/v1/account/{accountID}/groups
- POST /ads/v1/account/{accountID}/set-user-role
- POST /agency/balance
- POST /api/1/agency/clients
- POST /api/1/agency/clients/target/create
- POST /api/1/agency/clients/target/result
- POST /api/1/agency/finances/transactionsHistory
- POST /api/1/agency/users/invite/send
- POST /api/1/agency/users/invite/status
- POST /api/1/agency/users/verificationStatus
- POST /autostrategy/v1/budget
- POST /autostrategy/v1/campaign/create
- POST /autostrategy/v1/campaign/edit
- POST /autostrategy/v1/campaign/info
- POST /autostrategy/v1/campaign/stop
- POST /autostrategy/v1/campaigns
- POST /autostrategy/v1/stat
- POST /autoteka/v1/catalogs/resolve
- POST /autoteka/v1/get-leads/
- POST /autoteka/v1/monitoring/bucket/add
- POST /autoteka/v1/monitoring/bucket/delete
- POST /autoteka/v1/monitoring/bucket/remove
- POST /autoteka/v1/previews
- POST /autoteka/v1/reports
- POST /autoteka/v1/reports-by-vehicle-id
- POST /autoteka/v1/request-preview-by-external-item
- POST /autoteka/v1/request-preview-by-item-id
- POST /autoteka/v1/request-preview-by-regnumber
- POST /autoteka/v1/scoring/by-vehicle-id
- POST /autoteka/v1/specifications/by-plate-number
- POST /autoteka/v1/specifications/by-vehicle-id
- POST /autoteka/v1/sync/create-by-regnumber
- POST /autoteka/v1/sync/create-by-vin
- POST /autoteka/v1/teasers
- POST /autoteka/v1/valuation/by-specification
- POST /core/v1/accounts/{user_id}/items/{item_id}/bookings
- POST /digital-goods/v1/orders/{order_id}/cancel
- POST /digital-goods/v1/orders/{order_id}/escalate-to-arbitration
- POST /digital-goods/v1/orders/{order_id}/payout
- POST /digital-goods/v1/orders/{order_id}/send
- POST /digital-goods/v1/webhook
- POST /job/v1/applications/apply_actions
- POST /job/v1/applications/get_by_ids
- POST /job/v1/applications/set_is_viewed
- POST /job/v1/vacancies
- POST /job/v1/vacancies/{vacancy_id}/prolongate
- POST /job/v2/vacancies
- POST /job/v2/vacancies/batch
- POST /job/v2/vacancies/statuses
- POST /job/v2/vacancies/update/{vacancy_uuid}
- POST /promotion/v2/items/services/get
- POST /realty/v1/accounts/{user_id}/items/{item_id}/prices
- POST /realty/v1/items/intervals
- POST /realty/v1/items/{item_id}/base
- POST /realty/v1/report/create/{itemId}
- PUT /job/v1/applications/webhook
- PUT /job/v1/vacancies/archived/{vacancy_id}
- PUT /job/v1/vacancies/{vacancy_id}
- PUT /job/v2/vacancies/{vacancy_uuid}/auto_renewal
