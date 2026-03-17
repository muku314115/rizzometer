# Rizzometer Analytics Plan

## 1. CORE TRACKING EVENTS

| Event | Trigger | Properties | Purpose |
|-------|---------|-----------|---------|
| `request_received` | Any HTTP request to API | `method`, `endpoint`, `user_id` (nullable), `ip_hash`, `timestamp`, `request_id` | Baseline traffic monitoring; identify bot activity via IP patterns |
| `request_success` | HTTP 2xx response | `endpoint`, `method`, `status_code`, `response_time_ms`, `user_id`, `request_id` | Track successful operations; establish baseline latency by endpoint |
| `request_error` | HTTP 4xx/5xx response | `endpoint`, `method`, `status_code`, `error_code`, `error_message_sanitized`, `user_id` (nullable), `request_id` | Identify breaking changes, auth failures, validation errors |
| `first_use` | New `ip_hash` or new `user_id` detected | `ip_hash`, `user_id`, `endpoint_first_accessed`, `timestamp`, `user_agent_hash` | Track new user acquisition; detect bot signup waves |
| `latency_p95` | Every 5 minutes (aggregated) | `endpoint`, `p50_ms`, `p95_ms`, `p99_ms`, `request_count`, `timestamp` | Identify slow endpoints degrading experience |
| `user_session_start` | GET / with valid auth token | `user_id`, `session_id`, `ip_hash`, `timestamp`, `prev_session_id` (nullable) | Understand daily active users (DAU) and login patterns |
| `user_session_end` | Session timeout OR explicit logout | `user_id`, `session_id`, `session_duration_sec`, `last_endpoint`, `timestamp` | Calculate session length; detect forced logouts (bans) |

---

## 2. BUSINESS-SPECIFIC EVENTS (Rizzometer Core)

| Event | Trigger | Properties | Purpose |
|-------|---------|-----------|---------|
| `post_created` | POST /posts (201 created) | `post_id`, `user_id`, `content_length`, `category` (pickup_line / joke / scenario), `timestamp`, `has_media` | Measure content creation velocity; identify if users are posting (engagement) |
| `post_engagement` | POST /posts/{id}/like OR POST /posts/{id}/comment | `post_id`, `user_id`, `action_type` (like / comment), `target_user_id`, `timestamp`, `comment_length` (if comment) | Track engagement funnel: Are posts getting interaction? Identify viral posts (3+ engagements in 1hr) |
| `plagiarism_report_submitted` | POST /reports/plagiarism | `report_id`, `reporter_user_id`, `reported_post_id`, `reported_user_id`, `timestamp`, `confidence_score` (1-5 if auto-detection used), `report_reason` | **Critical for platform health**: Track false reports (spam), genuine plagiarism patterns, and reporter reliability |
| `account_penalty_applied` | Admin confirms plagiarism / Manual ban action | `penalized_user_id`, `penalty_type` (24h_ban / 7d_ban / permanent_ban), `reason`, `applied_by` (admin_id / system), `timestamp`, `posts_removed_count` | Ensure penalty system is working; detect if bans are too aggressive (user churn spike) |
| `content_discovery` | GET /posts (feed load) OR GET /posts?category=pickup_line | `user_id`, `feed_type` (home / trending / category), `posts_returned_count`, `timestamp` | Measure if content discovery is working; are trending posts surfacing correctly? |

---

## 3. ALERT CONDITIONS

### **WARNING LEVEL** (Investigate, may indicate issues)

| Alert | Condition | Action |
|-------|-----------|--------|
| **Elevated Error Rate** | Error rate > 1.5x baseline (baseline = last 7 days avg) | Check CloudWatch logs for error spike; review recent deploys |
| **Latency Spike** | p95 latency > 1000ms for any endpoint | Check database query performance; scale if CPU >70%