-- ============================================================
-- Lumina Learning — Seed Data
-- Run after migrations. Uses deterministic UUIDs for FK refs.
-- ============================================================

-- ============================================================
-- Instructors
-- ============================================================
insert into public.instructors (id, name, role, image_url, bio) values
  ('a1000000-0000-0000-0000-000000000001', 'Dr. Julian Vance',    'Quantum Computing Researcher',  null, 'Dr. Vance bridges the gap between theoretical physics and practical design, making complex concepts accessible to creative professionals.'),
  ('a1000000-0000-0000-0000-000000000002', 'Prof. Sarah Jenkins',  'Tech Historian & Author',       null, 'Prof. Jenkins has authored three bestselling books on the history of computing and lectures at Stanford on digital culture.'),
  ('a1000000-0000-0000-0000-000000000003', 'Dr. Alan Turing Jr.',  'Behavioral AI Researcher',      null, 'Dr. Turing Jr. combines decades of psychology research with modern AI to create more human-centered intelligent systems.'),
  ('a1000000-0000-0000-0000-000000000004', 'Mina Khurana',         'Staff Frontend Engineer',       null, 'Mina has built design systems used by millions and is passionate about declarative approaches to complex UI challenges.');

-- ============================================================
-- Courses
-- ============================================================
insert into public.courses (id, slug, title, description, category, level, image_url, duration_minutes, total_lessons, total_quizzes, is_ai_enhanced, instructor_id, published) values
  ('c1000000-0000-0000-0000-000000000001', 'quantum-mechanics-designers',
   'Quantum Mechanics for Designers',
   'Explore the elegant parallels between quantum theory and design systems. Learn how probability, superposition, and entanglement inspire new ways to think about UI architecture.',
   'Advanced Mathematics', 'Intermediate', null, 750, 24, 8, true,
   'a1000000-0000-0000-0000-000000000001', true),

  ('c1000000-0000-0000-0000-000000000002', 'digital-renaissance',
   'The Digital Renaissance 1970-2000',
   'A journey through the pivotal decades that shaped modern computing — from the birth of personal computers to the dawn of the internet era.',
   'History of Tech', 'Beginner', null, 525, 10, 6, false,
   'a1000000-0000-0000-0000-000000000002', true),

  ('c1000000-0000-0000-0000-000000000003', 'behavioral-economics-ai',
   'Behavioral Economics in AI',
   'Understand how cognitive biases, heuristics, and decision-making frameworks from behavioral economics apply to AI system design and user interaction.',
   'Modern Psychology', 'Advanced', null, 920, 15, 10, false,
   'a1000000-0000-0000-0000-000000000003', true),

  ('c1000000-0000-0000-0000-000000000004', 'declarative-ui-patterns',
   'Declarative UI Patterns',
   'Master the art of declarative programming for modern UI development — from React to SwiftUI, learn patterns that make interfaces predictable and maintainable.',
   'Web Engineering', 'Intermediate', null, 380, 10, 8, false,
   'a1000000-0000-0000-0000-000000000004', true);

-- ============================================================
-- Modules — Course 1: Quantum Mechanics for Designers
-- ============================================================
insert into public.modules (id, course_id, position, title, duration_minutes) values
  ('b1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0000-000000000001', 1, 'Module 1: Quantum Foundations',       130),
  ('b1000000-0000-0000-0001-000000000002', 'c1000000-0000-0000-0000-000000000001', 2, 'Module 2: Applied Quantum Design',    110),
  ('b1000000-0000-0000-0001-000000000003', 'c1000000-0000-0000-0000-000000000001', 3, 'Module 3: Quantum-Inspired Systems',  200),
  ('b1000000-0000-0000-0001-000000000004', 'c1000000-0000-0000-0000-000000000001', 4, 'Module 4: Capstone Project',          310);

-- Lessons — Course 1, Module 1
insert into public.lessons (id, module_id, position, display_id, title, duration_seconds) values
  ('d1000000-0001-0001-0000-000000000001', 'b1000000-0000-0000-0001-000000000001', 1, '1.1', 'Wave-Particle Duality in Design', 860),
  ('d1000000-0001-0001-0000-000000000002', 'b1000000-0000-0000-0001-000000000001', 2, '1.2', 'Superposition & UI States',       1330),
  ('d1000000-0001-0001-0000-000000000003', 'b1000000-0000-0000-0001-000000000001', 3, '1.3', 'Entanglement Patterns',           1125),
  ('d1000000-0001-0001-0000-000000000004', 'b1000000-0000-0000-0001-000000000001', 4, '1.4', 'Probability-Driven Layouts',       990),
  ('d1000000-0001-0001-0000-000000000005', 'b1000000-0000-0000-0001-000000000001', 5, '1.5', 'Quantum Logic Gates',             1140),
  ('d1000000-0001-0001-0000-000000000006', 'b1000000-0000-0000-0001-000000000001', 6, '1.6', 'Observer Effect in UX',           1215);

-- ============================================================
-- Modules — Course 2: The Digital Renaissance
-- ============================================================
insert into public.modules (id, course_id, position, title, duration_minutes) values
  ('b1000000-0000-0000-0002-000000000001', 'c1000000-0000-0000-0000-000000000002', 1, 'Module 1: The Microprocessor Revolution', 80),
  ('b1000000-0000-0000-0002-000000000002', 'c1000000-0000-0000-0000-000000000002', 2, 'Module 2: The Internet Age',              105),
  ('b1000000-0000-0000-0002-000000000003', 'c1000000-0000-0000-0000-000000000002', 3, 'Module 3: Cultural Impact',               90);

-- Lessons — Course 2, Module 1
insert into public.lessons (id, module_id, position, display_id, title, duration_seconds) values
  ('d1000000-0002-0001-0000-000000000001', 'b1000000-0000-0000-0002-000000000001', 1, '1.1', 'Intel 4004 and the Birth of an Era', 765),
  ('d1000000-0002-0001-0000-000000000002', 'b1000000-0000-0000-0002-000000000001', 2, '1.2', 'The Homebrew Computer Club',         1100),
  ('d1000000-0002-0001-0000-000000000003', 'b1000000-0000-0000-0002-000000000001', 3, '1.3', 'Apple, IBM, and the PC Wars',        910),
  ('d1000000-0002-0001-0000-000000000004', 'b1000000-0000-0000-0002-000000000001', 4, '1.4', 'The GUI Revolution',                 870);

-- Lessons — Course 2, Module 2
insert into public.lessons (id, module_id, position, display_id, title, duration_seconds) values
  ('d1000000-0002-0002-0000-000000000001', 'b1000000-0000-0000-0002-000000000002', 1, '2.1', 'ARPANET to World Wide Web', 1200),
  ('d1000000-0002-0002-0000-000000000002', 'b1000000-0000-0000-0002-000000000002', 2, '2.2', 'The Browser Wars',          1110),
  ('d1000000-0002-0002-0000-000000000003', 'b1000000-0000-0000-0002-000000000002', 3, '2.3', 'Dot-com Boom & Bust',       1335);

-- ============================================================
-- Modules — Course 3: Behavioral Economics in AI
-- ============================================================
insert into public.modules (id, course_id, position, title, duration_minutes) values
  ('b1000000-0000-0000-0003-000000000001', 'c1000000-0000-0000-0000-000000000003', 1, 'Module 1: Cognitive Biases & AI', 100),
  ('b1000000-0000-0000-0003-000000000002', 'c1000000-0000-0000-0000-000000000003', 2, 'Module 2: Decision Theory',       230),
  ('b1000000-0000-0000-0003-000000000003', 'c1000000-0000-0000-0000-000000000003', 3, 'Module 3: Nudge Design for AI',   190);

-- Lessons — Course 3, Module 1
insert into public.lessons (id, module_id, position, display_id, title, duration_seconds) values
  ('d1000000-0003-0001-0000-000000000001', 'b1000000-0000-0000-0003-000000000001', 1, '1.1', 'Anchoring Bias in Recommendations', 980),
  ('d1000000-0003-0001-0000-000000000002', 'b1000000-0000-0000-0003-000000000001', 2, '1.2', 'Loss Aversion in UI Design',        1210),
  ('d1000000-0003-0001-0000-000000000003', 'b1000000-0000-0000-0003-000000000001', 3, '1.3', 'Framing Effects on AI Outputs',      1110),
  ('d1000000-0003-0001-0000-000000000004', 'b1000000-0000-0000-0003-000000000001', 4, '1.4', 'Choice Architecture',                1320);

-- ============================================================
-- Modules — Course 4: Declarative UI Patterns
-- ============================================================
insert into public.modules (id, course_id, position, title, duration_minutes) values
  ('b1000000-0000-0000-0004-000000000001', 'c1000000-0000-0000-0000-000000000004', 1, 'Module 1: Declarative Foundations',    90),
  ('b1000000-0000-0000-0004-000000000002', 'c1000000-0000-0000-0000-000000000004', 2, 'Module 2: Advanced Patterns',          120),
  ('b1000000-0000-0000-0004-000000000003', 'c1000000-0000-0000-0000-000000000004', 3, 'Module 3: Cross-Platform Patterns',    170);

-- Lessons — Course 4, Module 1
insert into public.lessons (id, module_id, position, display_id, title, duration_seconds) values
  ('d1000000-0004-0001-0000-000000000001', 'b1000000-0000-0000-0004-000000000001', 1, '1.1', 'Imperative vs Declarative',      840),
  ('d1000000-0004-0001-0000-000000000002', 'b1000000-0000-0000-0004-000000000001', 2, '1.2', 'Component Composition',          1080),
  ('d1000000-0004-0001-0000-000000000003', 'b1000000-0000-0000-0004-000000000001', 3, '1.3', 'State as a Function of Props',   990),
  ('d1000000-0004-0001-0000-000000000004', 'b1000000-0000-0000-0004-000000000001', 4, '1.4', 'Reactive Data Binding',          1200);

-- Lessons — Course 4, Module 2
insert into public.lessons (id, module_id, position, display_id, title, duration_seconds) values
  ('d1000000-0004-0002-0000-000000000001', 'b1000000-0000-0000-0004-000000000002', 1, '2.1', 'Render Props & Slots',    1320),
  ('d1000000-0004-0002-0000-000000000002', 'b1000000-0000-0000-0004-000000000002', 2, '2.2', 'Headless Components',     1170),
  ('d1000000-0004-0002-0000-000000000003', 'b1000000-0000-0000-0004-000000000002', 3, '2.3', 'Server Components',       1440);

-- Lessons — Course 4, Module 3
insert into public.lessons (id, module_id, position, display_id, title, duration_seconds) values
  ('d1000000-0004-0003-0000-000000000001', 'b1000000-0000-0000-0004-000000000003', 1, '3.1', 'React Native Declarative Patterns', 1200),
  ('d1000000-0004-0003-0000-000000000002', 'b1000000-0000-0000-0004-000000000003', 2, '3.2', 'SwiftUI & Jetpack Compose',         1500),
  ('d1000000-0004-0003-0000-000000000003', 'b1000000-0000-0000-0004-000000000003', 3, '3.3', 'Universal Design Systems',          1320);
