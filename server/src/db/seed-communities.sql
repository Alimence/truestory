INSERT INTO communities (id, name, description, created_by) VALUES
  (1, 'Local news and infrastructure', 'Verified facts about roads, bridges and public works.', 1),
  (2, 'Media literacy', 'How to check sources and spot misinformation.', 2);

INSERT INTO threads (id, community_id, user_id, title, body) VALUES
  (1, 1, 2, 'How can we verify a road closure quickly?',
      'Which official sources should we check first when a closure is reported?'),
  (2, 2, 3, 'Tips for checking a photo before sharing',
      'Reverse image search, checking the date and finding the original source are good first steps. What else do you use?');

INSERT INTO comments (id, thread_id, user_id, body) VALUES
  (1, 1, 1, 'Start with the city press office or traffic authority, then compare with local news.'),
  (2, 2, 1, 'Check whether the photo appears in older articles before the event.');
