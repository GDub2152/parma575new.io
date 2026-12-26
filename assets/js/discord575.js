(() => {
  "use strict";
  const serverId = "1458504955060289660"; // Parma 575
  const inviteCode = "bF5Tqr7bXG";
  const count = document.getElementById("discord575-count");
  const countText = document.getElementById("discord575-count-text");
  const status = document.getElementById("discord575-status");
  const list = document.getElementById("discord575-members");
  if (!count || !countText || !status || !list) return;

  const widgetUrl = "https://discord.com/api/guilds/" + serverId + "/widget.json";
  const inviteUrl = "https://discord.com/api/v10/invites/" + inviteCode + "?with_counts=true";
  const validCount = value => Number.isInteger(value) && value >= 0;
  let busy = false;

  async function getJson(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url, { credentials: "omit", signal: controller.signal });
      if (!response.ok) throw new Error("Discord HTTP " + response.status);
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  function showCount(value) {
    countText.textContent = value.toLocaleString("en-US") + " online";
    count.dataset.live = "true";
  }

  function showMembers(members) {
    list.replaceChildren();
    for (const member of members) {
      if (typeof member.username !== "string" || member.status === "offline") continue;
      const li = document.createElement("li");
      // Only load public Discord avatar URLs, never HTML from the API.
      try {
        const url = new URL(member.avatar_url);
        if (url.protocol === "https:" && (url.hostname === "cdn.discordapp.com" || url.hostname === "media.discordapp.net" || url.hostname === "discord.com")) {
          const avatar = document.createElement("img");
          avatar.src = url.href;
          avatar.alt = "";
          avatar.loading = "lazy";
          avatar.addEventListener("error", () => avatar.remove(), { once: true });
          li.append(avatar);
        }
      } catch (_) { /* The username is still displayed. */ }
      const name = document.createElement("span");
      name.textContent = member.username;
      li.append(name);
      list.append(li);
    }
    list.hidden = list.children.length === 0;
  }

  async function refresh() {
    if (busy) return;
    busy = true;
    try {
      try {
        const widget = await getJson(widgetUrl);
        if (!validCount(widget.presence_count)) throw new Error("Missing online count");
        showCount(widget.presence_count);
        showMembers(Array.isArray(widget.members) ? widget.members : []);
        status.textContent = list.hidden
          ? (widget.presence_count === 0 ? "No members online right now." : "Online member names are not available.")
          : "Online members shared by Discord.";
        return;
      } catch (_) {
        // A server's public widget can be disabled; invite counts still work.
      }
      const invite = await getJson(inviteUrl);
      if (!invite.guild || invite.guild.id !== serverId || !validCount(invite.approximate_presence_count)) {
        throw new Error("Missing Parma 575 presence count");
      }
      showCount(invite.approximate_presence_count);
      showMembers([]);
      status.textContent = validCount(invite.approximate_member_count)
        ? invite.approximate_member_count.toLocaleString("en-US") + " members · Online count is approximate."
        : "Online count is approximate.";
    } catch (_) {
      countText.textContent = "Status unavailable";
      count.dataset.live = "false";
      showMembers([]);
      status.textContent = "Live status is temporarily unavailable. You can still join the server.";
    } finally {
      busy = false;
    }
  }

  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
})();
