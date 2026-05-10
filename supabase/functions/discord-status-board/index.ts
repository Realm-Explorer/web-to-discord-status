import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7';

/**
 * 💡 LEARN: How this function works
 * 1. It receives an HTTP request (can be from a Cron job or a Webhook).
 * 2. It connects to your Supabase Database using "Service Role" permissions (bypasses RLS).
 * 3. It counts rows in your tables to get "Live Metrics".
 * 4. It formats those metrics into a "Discord Embed".
 * 5. It sends a POST request to the Discord API to show the stats in your channel.
 */

Deno.serve(async (req: Request) => {
  // --- STEP 1: LOAD SECRETS ---
  // Deno.env.get() pulls variables safely from your Supabase Dashboard settings.
  const discordToken = Deno.env.get('DISCORD_BOT_TOKEN');
  const channelId = Deno.env.get('DISCORD_CHANNEL_ID');
  
  // These two are automatically provided by Supabase in every Edge Function.
  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? "";
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? "";

  // --- STEP 2: VALIDATION ---
  // We check if the secrets exist. If not, we stop early with a clear error.
  if (!discordToken || !channelId) {
    console.error("Setup Error: Missing Discord Bot Token or Channel ID in environment variables.");
    return new Response(JSON.stringify({ error: "Configuration missing" }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }

  // --- STEP 3: INITIALIZE SUPABASE ---
  // We use the 'Service Role Key' because this is a server-side task that needs
  // to count all users/servers regardless of Row Level Security (RLS).
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    // --- STEP 4: FETCH METRICS ---
    // We use { count: 'exact', head: true } to get the number of rows without
    // actually downloading all the data. This is fast and saves memory!
    const { count: userCount, error: userError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    const { count: serverCount, error: serverError } = await supabase
      .from('servers')
      .select('*', { count: 'exact', head: true });

    if (userError || serverError) throw new Error("Could not fetch data from database.");

    // --- STEP 5: DESIGN THE DISCORD EMBED ---
    // This is the object that tells Discord how to draw the "Status Card".
    const embed = {
      title: "🌐 Live Platform Status",
      description: "Real-time statistics fetched directly from our database.",
      color: 0x2ecc71, // This is a Hex color code (Green)
      fields: [
        { name: "Total Users", value: `👥 ${userCount ?? 0}`, inline: true },
        { name: "Active Servers", value: `🖥️ ${serverCount ?? 0}`, inline: true },
      ],
      footer: { text: "Update powered by Realm Explorer Logic" },
      timestamp: new Date().toISOString(),
    };

    // --- STEP 6: TALK TO DISCORD ---
    // We send our embed to the Discord 'channels/messages' endpoint.
    const response = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${discordToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ embeds: [embed] }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Discord API said: ${errorData.message}`);
    }

    return new Response(JSON.stringify({ message: "Status updated successfully!" }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Function Error Log:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
