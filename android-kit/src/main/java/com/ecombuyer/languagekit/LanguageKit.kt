package com.ecombuyer.languagekit

import androidx.appcompat.app.AppCompatDelegate
import androidx.core.os.LocaleListCompat
import java.util.Locale

/**
 * Reads and changes the app's language with Android's per-app language system
 * (AppCompatDelegate). Android saves the choice and restarts the screen with the new
 * language and layout direction, so nothing else is needed.
 */
object LanguageKit {

    /** True when the user has not chosen a language yet (the app follows the phone). */
    fun isFollowingPhone(): Boolean = AppCompatDelegate.getApplicationLocales().isEmpty

    /** The language the app shows now: the chosen one, else the phone's, else English. */
    fun current(): KitLanguage {
        Languages.match(AppCompatDelegate.getApplicationLocales()[0])?.let { return it }
        val phone = LocaleListCompat.getAdjustedDefault()
        for (i in 0 until phone.size()) Languages.match(phone[i])?.let { return it }
        return Languages.match(Locale.getDefault()) ?: Languages.ENGLISH
    }

    /** Switches the app to [language]. Call on the main thread; the activity is recreated. */
    fun apply(language: KitLanguage) {
        AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(language.tag))
    }

    /** Goes back to following the phone's language. */
    fun followPhone() {
        AppCompatDelegate.setApplicationLocales(LocaleListCompat.getEmptyLocaleList())
    }
}
