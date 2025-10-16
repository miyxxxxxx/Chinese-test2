/*
  # Create chinese_words table for vocabulary learning

  ## Overview
  This migration creates a table to store Chinese vocabulary words with their pronunciations,
  meanings, and learning status for a language learning application.

  ## New Tables
  1. `chinese_words`
    - `id` (uuid, primary key) - Unique identifier for each word
    - `word` (text, not null) - The Chinese character(s)
    - `pinyin` (text, not null) - Pronunciation in pinyin romanization
    - `meaning` (text, not null) - Japanese or English meaning/translation
    - `is_learned` (boolean, default false) - Learning status flag
    - `created_at` (timestamptz) - Timestamp when the record was created

  ## Security
  - Enable Row Level Security (RLS) on `chinese_words` table
  - Add policy to allow all users to read words (public access for learning)
  - Add policy to allow all users to update learning status

  ## Notes
  - This is a simple implementation allowing public access
  - For production with user authentication, policies should be restricted to authenticated users
  - Default value for is_learned is false (not yet learned)
*/

CREATE TABLE IF NOT EXISTS chinese_words (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word text NOT NULL,
  pinyin text NOT NULL,
  meaning text NOT NULL,
  is_learned boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chinese_words ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to words"
  ON chinese_words
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public update of learning status"
  ON chinese_words
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

INSERT INTO chinese_words (word, pinyin, meaning) VALUES
  ('你好', 'nǐ hǎo', 'こんにちは'),
  ('谢谢', 'xiè xie', 'ありがとう'),
  ('再见', 'zài jiàn', 'さようなら'),
  ('早上好', 'zǎo shang hǎo', 'おはようございます'),
  ('晚安', 'wǎn ān', 'おやすみなさい'),
  ('对不起', 'duì bu qǐ', 'ごめんなさい'),
  ('没关系', 'méi guān xi', '大丈夫です'),
  ('请', 'qǐng', 'どうぞ'),
  ('是', 'shì', 'はい'),
  ('不是', 'bú shì', 'いいえ')
ON CONFLICT DO NOTHING;
