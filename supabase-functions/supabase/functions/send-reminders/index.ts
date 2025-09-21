// Use the correct CDN import for Supabase Edge Functions
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// Deno-compatible Supabase client
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

serve(async (req: Request) => {
  try {
    console.log("🚀 Starting send-reminders function...");
    
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("NEXT_PUBLIC_SUPABASE_URL");
    const supabaseKey = Deno.env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    
    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Missing Supabase environment variables");
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    console.log("✅ Supabase client initialized");

    // Fetch study blocks where reminder_sent is false
    console.log("📋 Fetching study blocks...");
    const { data: blocks, error } = await supabase
      .from("study_blocks")
      .select("*")
      .eq("reminder_sent", false);

    if (error) {
      console.error("❌ Supabase error:", error);
      throw error;
    }

    console.log(`📊 Found ${(blocks || []).length} blocks to process`);

    const now = new Date();
    const processedBlocks = [];
    const errors = [];

    for (const block of blocks || []) {
      console.log(`🔄 Processing reminder for block ${block.id} to user ${block.user_id}`);

      try {
        // Update reminder_sent in Supabase
        const { error: updateError } = await supabase
          .from("study_blocks")
          .update({ reminder_sent: true })
          .eq("id", block.id);

        if (updateError) {
          console.error(`❌ Error updating block ${block.id}:`, updateError);
          errors.push({ block_id: block.id, error: updateError.message });
          continue; // Skip to next block
        }

        // Log in Supabase reminder_logs table
        const { error: logError } = await supabase
          .from("reminder_logs")
          .insert({
            block_id: block.id,
            user_id: block.user_id,
            timestamp: now.toISOString(),
            message: `Reminder sent for block ${block.id}`,
          });

        if (logError) {
          console.error(`⚠️ Error logging to Supabase for block ${block.id}:`, logError);
          // Don't fail the entire process for logging errors
        }

        processedBlocks.push(block.id);
        console.log(`✅ Successfully processed block ${block.id}`);

      } catch (blockError) {
        console.error(`❌ Error processing block ${block.id}:`, blockError);
        errors.push({ block_id: block.id, error: blockError.message });
      }
    }

    console.log(`🎉 Successfully processed ${processedBlocks.length} reminders`);
    
    if (errors.length > 0) {
      console.log(`⚠️ ${errors.length} errors occurred during processing`);
    }

    return new Response(
      JSON.stringify({ 
        status: "success", 
        remindersSent: processedBlocks.length,
        totalFound: (blocks || []).length,
        processedBlocks,
        errors: errors.length > 0 ? errors : undefined,
        timestamp: now.toISOString()
      }),
      { 
        headers: { "Content-Type": "application/json" },
        status: 200 
      }
    );

  } catch (err) {
    console.error("💥 Critical error in send-reminders:", err);
    
    return new Response(
      JSON.stringify({ 
        status: "error", 
        message: err.message || String(err),
        timestamp: new Date().toISOString()
      }),
      { 
        headers: { "Content-Type": "application/json" }, 
        status: 500 
      }
    );
  }
});