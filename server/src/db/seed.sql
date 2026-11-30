INSERT INTO users (id, username, email, password_hash, reputation) VALUES
  (1, 'amina',  'amina@example.com',  'placeholder', 10),
  (2, 'brian',  'brian@example.com',  'placeholder', 5),
  (3, 'chloe',  'chloe@example.com',  'placeholder', 2);

INSERT INTO events (id, title, description, created_by) VALUES
  (1, 'Riverside Bridge closure in Demo City',
      'The Riverside Bridge was closed to traffic on Monday morning. What do we know for sure?',
      1);

INSERT INTO posts (id, event_id, user_id, type, parent_id, body) VALUES
  (1, 1, 1, 'claim',    NULL, 'The bridge was closed at 9:00 AM after inspectors found cracks in a support beam.'),
  (2, 1, 2, 'claim',    NULL, 'The bridge collapsed completely and many people were injured.'),
  (3, 1, 3, 'claim',    NULL, 'The city has announced the bridge will reopen next Friday.'),
  (4, 1, 2, 'question', NULL, 'Is anyone able to confirm whether there were any injuries?'),
  (5, 1, 1, 'answer',   4,    'The city press release states that there were no injuries.');

INSERT INTO evidence (post_id, url, description) VALUES
  (1, 'https://example.com/city-press-release', 'City press release about the inspection'),
  (3, 'https://example.com/reopening-notice',   'Reopening notice');

INSERT INTO votes (post_id, user_id, value) VALUES
  (1, 1, 1), (1, 2, 1), (1, 3, 1),
  (2, 1, -1), (2, 3, -1),
  (3, 1, 1), (3, 2, -1);