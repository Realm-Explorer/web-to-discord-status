import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * 💡 LEARN: How to connect any Website to Discord
 * 1. This function is for developers who DON'T use Supabase for their main database.
 * 2. It calls your existing website's API (e.g., https://api.yoursite.com/stats).
 * 3. It parses the JSON data returned by your site.
 * 4. It formats that data into a Discord Embed.
 * 5. It pushes the update to Discord.
 */

Deno.serve(async (req: Request) => {
  // --- STEP 1: LOAD SECRETS ---
  const discordToken = Deno.env.get('DISCORD_BOT_TOKEN');
  const channelId = Deno.env.get('DISCORD_CHANNEL_ID');
  
  // Use a secret for your API URL so it's not hardcoded!
  const externalApiUrl = Deno.env.get('EXTERNAL_STATS_API_URL') ?? "https://api.example.com/stats";

  // --- STEP 2: VALIDATION ---
  if (!discordToken || !channelId) {
    return new Response(JSON.stringify({ error: "Missing Discord configuration" }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    // --- STEP 3: FETCH FROM YOUR WEBSITE ---
    // We use the standard fetch() API, which is built into Deno.
    const apiResponse = await fetch(externalApiUrl, {
      headers: { 'Accept': 'application/json' }
    });
    
    if (!apiResponse.ok) throw new Error("Could not reach your website's API.");
    
    // Convert the raw response into a JavaScript object
    const stats = await apiResponse.json();
    
    // --- STEP 4: EXTRACT YOUR DATA ---
    // Change these keys to match whatever your API returns!
    const userCount = stats.users ?? stats.total_users ?? 0;
    const activeProjects = stats.projects ?? 0;

    // --- STEP 5: DESIGN THE DISCORD EMBED ---
    const embed = {
      title: "🌍 Global Platform Status",
      description: "Live metrics fetched from our external API integration.",
      color: 0x3498db, // Blue (to differentiate from Supabase version)
      fields: [
        { name: "Total Community", value: `📈 ${userCount}`, inline: true },
        { name: "Active Projects", value: `📂 ${activeProjects}`, inline: true },
      ],
      footer: { text: "External Logic Template" },
      timestamp: new Date().toISOString(),
    };

    // --- STEP 6: SEND TO DISCORD ---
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
      throw new Error(`Discord API error: ${errorData.message}`);
    }

    return new Response(JSON.stringify({ message: "External status board updated!" }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Function error:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
