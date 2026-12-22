package com.ecombuyer.languagekit

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class LanguagesTest {
    @Test fun hasTwentyUniqueLanguages() {
        assertEquals(20, Languages.all.size)
        assertEquals(20, Languages.all.map { it.tag }.toSet().size)
        assertEquals("en", Languages.all.first().tag)
    }

    @Test fun onlyUrduAndArabicAreRightToLeft() {
        assertEquals(setOf("ur", "ar"), Languages.all.filter { it.isRtl }.map { it.tag }.toSet())
    }

    @Test fun matchesPhoneTags() {
        assertEquals("ta", Languages.match("ta-IN")?.tag)
        assertEquals("pt-BR", Languages.match("pt-PT")?.tag)
        assertEquals("zh-CN", Languages.match("zh-Hans-CN")?.tag)
        assertEquals("id", Languages.match("in")?.tag)
        assertEquals("id", Languages.match("in-ID")?.tag)
        assertNull(Languages.match("sw"))
        assertNull(Languages.match(""))
    }

    @Test fun searchIgnoresCaseAndAccents() {
        assertEquals(listOf("tr"), Languages.search("turk").map { it.tag })
        assertEquals(listOf("tr"), Languages.search("TÜRK").map { it.tag })
        assertEquals(listOf("ta"), Languages.search("தமி").map { it.tag })
        assertEquals(listOf("pt-BR"), Languages.search("portug").map { it.tag })
        assertEquals(20, Languages.search("  ").size)
        assertTrue(Languages.search("xyz").isEmpty())
    }
}
