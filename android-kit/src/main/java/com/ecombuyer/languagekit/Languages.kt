package com.ecombuyer.languagekit

import java.text.Normalizer
import java.util.Locale

/** One supported language. [tag] is the BCP 47 tag passed to Android, such as "pt-BR". */
data class KitLanguage(
    val tag: String,
    val nativeName: String,
    val englishName: String,
    val isRtl: Boolean = false,
)

/**
 * The 20 languages. Keep this list in step with language-kit/config.ts: `npm test` in
 * Language_package fails if the two differ.
 */
object Languages {
    val ENGLISH = KitLanguage("en", "English", "English")

    val all: List<KitLanguage> = listOf(
        ENGLISH,
        KitLanguage("hi", "हिन्दी", "Hindi"),
        KitLanguage("ta", "தமிழ்", "Tamil"),
        KitLanguage("te", "తెలుగు", "Telugu"),
        KitLanguage("bn", "বাংলা", "Bengali"),
        KitLanguage("ur", "اردو", "Urdu", isRtl = true),
        KitLanguage("ar", "العربية", "Arabic", isRtl = true),
        KitLanguage("es", "Español", "Spanish"),
        KitLanguage("pt-BR", "Português (Brasil)", "Portuguese (Brazil)"),
        KitLanguage("fr", "Français", "French"),
        KitLanguage("de", "Deutsch", "German"),
        KitLanguage("it", "Italiano", "Italian"),
        KitLanguage("ru", "Русский", "Russian"),
        KitLanguage("tr", "Türkçe", "Turkish"),
        KitLanguage("id", "Bahasa Indonesia", "Indonesian"),
        KitLanguage("vi", "Tiếng Việt", "Vietnamese"),
        KitLanguage("th", "ไทย", "Thai"),
        KitLanguage("ja", "日本語", "Japanese"),
        KitLanguage("ko", "한국어", "Korean"),
        KitLanguage("zh-CN", "简体中文", "Chinese (Simplified)"),
    )

    private fun baseOf(tag: String): String {
        val base = tag.lowercase(Locale.ROOT).split('-', '_').first()
        return if (base == "in") "id" else base // Android reports Indonesian as "in"
    }

    /** The supported language for a tag such as "ta-IN", or null. Any region matches: pt-PT gives pt-BR. */
    fun match(tag: String?): KitLanguage? {
        if (tag.isNullOrBlank()) return null
        val base = baseOf(tag)
        return all.firstOrNull { baseOf(it.tag) == base }
    }

    fun match(locale: Locale?): KitLanguage? = locale?.let { match(it.toLanguageTag()) }

    private fun fold(s: String): String =
        Normalizer.normalize(s, Normalizer.Form.NFD)
            .replace(Regex("\\p{Mn}+"), "")
            .lowercase(Locale.ROOT)
            .trim()

    /** Finds languages by native name, English name or tag. Case and accents are ignored. */
    fun search(query: String): List<KitLanguage> {
        val q = fold(query)
        if (q.isEmpty()) return all
        return all.filter { l -> listOf(l.nativeName, l.englishName, l.tag).any { fold(it).contains(q) } }
    }
}
