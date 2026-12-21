# Wireframes

Plain-text sketches of each screen. The built screens follow these layouts.

## Home
```
+--------------------------------------------------------------+
| TrueStory                              Log in   Register     |
+--------------------------------------------------------------+
|  The facts, ranked by evidence.                              |
|  Pick an event, add what you know with a source, and vote.   |
|                                                              |
|  Events                                                      |
|  +--------------------------------------------------------+  |
|  | Riverside Bridge closure in Demo City                  |  |
|  | The bridge was closed on Monday morning...             |  |
|  | 4 claims, 1 question. Opened by amina                  |  |
|  +--------------------------------------------------------+  |
|  [ Open a new event form (logged in) ]                       |
|                                                              |
|  Communities                                                 |
|  +--------------------------------------------------------+  |
|  | Media literacy - 1 thread                              |  |
|  +--------------------------------------------------------+  |
+--------------------------------------------------------------+
```

## Event page
```
+--------------------------------------------------------------+
| All events                                                   |
| +----------------------------------------------------------+ |
| | Riverside Bridge closure in Demo City                    | |
| | The bridge was closed Monday... Opened by amina          | |
| +----------------------------------------------------------+ |
| ( Best supported )  ( Newest )                               |
| +----------------------------------------------------------+ |
| | Add to this event:  (o) Claim  ( ) Question              | |
| | [ text ]  [ evidence link ]  [ link description ]  Post  | |
| +----------------------------------------------------------+ |
|  ^   claim [Supported]                                       |
|  3   The bridge was closed at 9:00 AM after cracks...        |
|  v   by amina (2)  Report                                    |
|      * City press release about the inspection               |
|      Ranking score 6 = votes 3 + evidence 3                  |
|                                                              |
|  ^   question                                                |
|  0   Is anyone able to confirm whether there were injuries?  |
|  v     ^  answer: The city press release says none.          |
|        v  by amina (2)  Report                               |
|      [ Write an answer... ] [Answer]                         |
+--------------------------------------------------------------+
```

## Community and thread
```
Community: name, description, [ Start a thread form ]
  Thread card: title, first lines, "by brian, 2 comments"
Thread: title, text, Report, comments (each with Report), [ comment box ]
```

## Profile
```
tester_one
Member since 21/12/2026
 12 reputation
[Claims 3] [Supported claims 1] [Questions 1] [Answers 2] [Threads 0] [Comments 4]
Recent posts: each links to its event
```

## Moderation (moderators only)
```
Reported items
+----------------------------------------------------------+
| The bridge collapsed completely and many were injured.   |
| claim by brian in Riverside Bridge closure               |
| 2 reports                                                |
|  - False information by tester_one: No source            |
|  - Harmful by amina: could cause panic                   |
| [ Hide it ]  [ Dismiss reports ]                         |
+----------------------------------------------------------+
Hidden items: each with [ Restore ]
```
