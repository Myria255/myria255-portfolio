-- =============================================================================
-- Initial seed data — preserves all existing portfolio content
-- Safe to re-run (uses ON CONFLICT DO NOTHING)
-- =============================================================================

INSERT INTO public.projects (
  slug, kind, status, category_fr, category_en, title_fr, title_en,
  description_fr, description_en, technologies, github_url, demo_url,
  icon_name, tone, is_featured, is_published, display_order
)
VALUES
  (
    'bootcamp-tta',
    'training',
    'completed',
    'Formation et travaux pratiques',
    'Training & hands-on labs',
    'COT GenAI & Machine Learning Bootcamp — 2026',
    'COT GenAI & Machine Learning Bootcamp — 2026',
    'Formation pratique en Machine Learning et IA générative, comprenant des travaux sur le Deep Learning, le NLP, les LLM, le RAG, le Prompt Engineering et les agents IA.',
    'Hands-on training in Machine Learning and Generative AI, covering Deep Learning, NLP, LLMs, RAG, Prompt Engineering and AI agents.',
    ARRAY['Machine Learning', 'Deep Learning', 'NLP', 'LLM', 'RAG', 'Prompt Engineering', 'AI Agents'],
    'https://github.com/myria255/BOOTCAMP-TTA',
    NULL,
    'graduation',
    'petal',
    true,
    true,
    1
  ),
  (
    'meetora',
    'project',
    'in_development',
    'Projet logiciel',
    'Software project',
    'Meetora',
    'Meetora',
    'Solution de gestion des réunions et des notes destinée notamment aux entreprises africaines.',
    'A meeting and note management solution designed especially for African businesses.',
    ARRAY[]::text[],
    NULL,
    NULL,
    'notebook',
    'wine',
    true,
    true,
    2
  ),
  (
    'phishing-detection',
    'project',
    'archived',
    'IA · Sécurité',
    'AI · Security',
    'Détection de phishing par IA',
    'AI phishing detection',
    'Concept de détecteur combinant NLP, machine learning et règles pour identifier des messages suspects.',
    'A detector concept combining NLP, machine learning and rules to identify suspicious messages.',
    ARRAY['Python', 'NLP', 'Machine Learning'],
    'https://github.com/myria255',
    NULL,
    'shield',
    'wine',
    false,
    false,
    3
  ),
  (
    'sms-classification',
    'training',
    'archived',
    'Machine Learning',
    'Machine Learning',
    'Classification de SMS',
    'SMS spam classification',
    'Expérimentation de classification ham/spam avec TF-IDF, régression logistique et LSTM, avec comparaison des métriques.',
    'Ham/spam classification experiments using TF-IDF, logistic regression and LSTM, with metric comparisons.',
    ARRAY['TF-IDF', 'Logistic Regression', 'LSTM'],
    'https://github.com/myria255',
    NULL,
    'brain',
    'berry',
    false,
    false,
    4
  ),
  (
    'cyberquiz',
    'project',
    'archived',
    'Web · Cybersécurité',
    'Web · Cybersecurity',
    'CyberQuiz',
    'CyberQuiz',
    'Plateforme de quiz inspirée des parcours d’apprentissage en cybersécurité, avec Supabase.',
    'A cybersecurity learning quiz platform inspired by hands-on learning paths, powered by Supabase.',
    ARRAY['React Native', 'Supabase', 'Education'],
    'https://github.com/myria255',
    NULL,
    'code',
    'rose',
    false,
    false,
    5
  ),
  (
    'secure-big-data',
    'training',
    'archived',
    'Architecture de sécurité',
    'Security Architecture',
    'Architecture Big Data sécurisée',
    'Secure Big Data architecture',
    'Étude de conception d’une architecture Big Data sécurisée pour un contexte clinique, avec contrôle des accès, chiffrement et audit.',
    'A secure Big Data architecture study for a clinical context, covering access control, encryption and auditing.',
    ARRAY['Big Data', 'IAM', 'Audit'],
    'https://github.com/myria255',
    NULL,
    'database',
    'petal',
    false,
    false,
    6
  )
ON CONFLICT (slug) DO NOTHING;

-- Initial journey entries (matches existing portfolio)
INSERT INTO public.journey_entries (
  entry_type, title_fr, title_en, organization, start_date, end_date, status,
  description_fr, description_en, skills, is_published, display_order
)
SELECT * FROM (
  VALUES
    (
      'education',
      'Master Cybersécurité et Intelligence Artificielle',
      'Master''s in Cybersecurity and Artificial Intelligence',
      'Formation académique',
      DATE '2024-09-01',
      NULL::date,
      'in_progress',
      'Approche transversale reliant la sécurité des systèmes, l’analyse des menaces, les travaux Blue Team et les méthodes d’intelligence artificielle.',
      'Cross-disciplinary program connecting system security, threat analysis, Blue Team labs and artificial intelligence methods.',
      ARRAY['Cybersécurité', 'Blue Team', 'SOC', 'Machine Learning', 'Audit SI'],
      true,
      1
    ),
    (
      'education',
      'COT GenAI & Machine Learning Bootcamp',
      'COT GenAI & Machine Learning Bootcamp',
      'Bootcamp pratique',
      DATE '2026-01-01',
      DATE '2026-06-01',
      'completed',
      'GenAI & Machine Learning — Deep Learning, NLP, RAG, LLM, prompt engineering et agents IA.',
      'GenAI & Machine Learning — Deep Learning, NLP, RAG, LLMs, prompt engineering and AI agents.',
      ARRAY['Machine Learning', 'Deep Learning', 'NLP', 'RAG', 'LLM', 'Prompt Engineering'],
      true,
      2
    )
) AS v(entry_type, title_fr, title_en, organization, start_date, end_date, status, description_fr, description_en, skills, is_published, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.journey_entries);

-- =============================================================================
-- After creating your admin user in Supabase Auth -> Users, grant admin access:
-- INSERT INTO public.admin_users (user_id) VALUES ('<YOUR-AUTH-USER-UUID>');
-- =============================================================================
