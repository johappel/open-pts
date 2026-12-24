import { type Plugin, tool } from "@opencode-ai/plugin"

// Gibt der Supervision das Gespräch im Wortlaut, damit der Companion es nicht selbst zusammenfasst.
export const PtsVerlauf: Plugin = async ({ client }) => ({
  tool: {
    pts_verlauf: tool({
      description: "Gibt das laufende Gespräch zwischen Lehrkraft und Companion im Wortlaut zurück (für die Supervision).",
      args: {},
      async execute(_args, context) {
        const query = { directory: context.directory }
        const { data: hier } = await client.session.get({ path: { id: context.sessionID }, query })
        // Im Unteragenten zählt die übergeordnete Sitzung.
        const id = hier?.parentID ?? context.sessionID
        const { data: nachrichten } = await client.session.messages({ path: { id }, query })
        const verlauf = (nachrichten ?? []).flatMap((m) => {
          const text = m.parts
            .flatMap((p) => (p.type === "text" && !p.synthetic && !p.ignored ? [p.text.trim()] : []))
            .join("\n")
            .trim()
          return text ? [`${m.info.role === "user" ? "Lehrkraft" : "Companion"}: ${text}`] : []
        })
        return verlauf.join("\n\n") || "Kein Verlauf gefunden."
      },
    }),
  },
})
