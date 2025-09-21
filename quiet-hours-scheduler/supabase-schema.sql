-- Enable Row Level Security
ALTER TABLE IF EXISTS study_blocks ENABLE ROW LEVEL SECURITY;

-- Create study_blocks table
CREATE TABLE IF NOT EXISTS study_blocks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  reminder_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create RLS policies
CREATE POLICY "Users can view their own study blocks" ON study_blocks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own study blocks" ON study_blocks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own study blocks" ON study_blocks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own study blocks" ON study_blocks
  FOR DELETE USING (auth.uid() = user_id);

-- Create function to prevent overlapping time blocks
CREATE OR REPLACE FUNCTION check_no_overlapping_blocks()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if there are any overlapping blocks for the same user
  IF EXISTS (
    SELECT 1 FROM study_blocks 
    WHERE user_id = NEW.user_id 
    AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
    AND (
      (NEW.start_time < end_time AND NEW.end_time > start_time)
    )
  ) THEN
    RAISE EXCEPTION 'Study blocks cannot overlap for the same user';
  END IF;
  
  -- Ensure start_time is before end_time
  IF NEW.start_time >= NEW.end_time THEN
    RAISE EXCEPTION 'Start time must be before end time';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to enforce no overlapping blocks
DROP TRIGGER IF EXISTS check_no_overlapping_blocks_trigger ON study_blocks;
CREATE TRIGGER check_no_overlapping_blocks_trigger
  BEFORE INSERT OR UPDATE ON study_blocks
  FOR EACH ROW
  EXECUTE FUNCTION check_no_overlapping_blocks();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update updated_at
DROP TRIGGER IF EXISTS update_study_blocks_updated_at ON study_blocks;
CREATE TRIGGER update_study_blocks_updated_at
  BEFORE UPDATE ON study_blocks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create index for better performance on user queries
CREATE INDEX IF NOT EXISTS idx_study_blocks_user_id ON study_blocks(user_id);
CREATE INDEX IF NOT EXISTS idx_study_blocks_start_time ON study_blocks(start_time);
CREATE INDEX IF NOT EXISTS idx_study_blocks_reminder_sent ON study_blocks(reminder_sent);
