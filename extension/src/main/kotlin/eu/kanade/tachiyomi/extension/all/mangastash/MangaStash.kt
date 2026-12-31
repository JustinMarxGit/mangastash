package eu.kanade.tachiyomi.extension.all.mangastash

import android.app.Application
import android.content.Context
import android.os.Build
import android.text.InputType
import androidx.preference.EditTextPreference
import androidx.preference.PreferenceScreen
import eu.kanade.tachiyomi.source.ConfigurableSource
import eu.kanade.tachiyomi.source.UnmeteredSource
import eu.kanade.tachiyomi.source.model.Filter
import eu.kanade.tachiyomi.source.model.FilterList
import eu.kanade.tachiyomi.source.model.MangasPage
import eu.kanade.tachiyomi.source.model.Page
import eu.kanade.tachiyomi.source.model.SChapter
import eu.kanade.tachiyomi.source.model.SManga
import eu.kanade.tachiyomi.source.model.SMangaUpdate
import eu.kanade.tachiyomi.source.online.HttpSource
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import okhttp3.HttpUrl
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.Response
import org.json.JSONArray
import org.json.JSONObject
import uy.kohesive.injekt.Injekt
import uy.kohesive.injekt.api.get
import java.io.IOException

/**
 * Shows a MangaStash server in Mihon.
 *
 * Opening or downloading a chapter asks the server to get it first. The server saves it to the
 * library, then the pages come here. Deleting a chapter in Mihon only deletes the phone's copy.
 */
class MangaStash : HttpSource(), ConfigurableSource, UnmeteredSource {

    override val name = "MangaStash"
    override val lang = "all"
    override val supportsLatest = true

    private val preferences by lazy {
        Injekt.get<Application>().getSharedPreferences("source_$id", Context.MODE_PRIVATE)
    }

    override val baseUrl: String
        get() = preferences.getString(ADDRESS, "").orEmpty().trim().trimEnd('/')

    /** The token goes to the configured server only, whatever address a request ends up at. */
    override val client: OkHttpClient by lazy {
        network.client.newBuilder().addInterceptor { chain ->
            val request = chain.request()
            val token = preferences.getString(TOKEN, "").orEmpty()
            if (token.isEmpty() || !isServer(request.url) || request.header("Authorization") != null) {
                chain.proceed(request)
            } else {
                chain.proceed(request.newBuilder().header("Authorization", "Bearer $token").build())
            }
        }.build()
    }

    private fun isServer(url: HttpUrl): Boolean {
        val server = baseUrl.toHttpUrlOrNull() ?: return false
        return url.scheme == server.scheme && url.host == server.host && url.port == server.port
    }

    // Browsing

    override suspend fun getPopularManga(page: Int) = cards("library", "page" to "$page")

    override suspend fun getLatestUpdates(page: Int) = cards("library", "page" to "$page", "sort" to "latest")

    override suspend fun getSearchManga(page: Int, query: String, filters: FilterList): MangasPage {
        val libraryOnly = filters.filterIsInstance<LibraryOnly>().any { it.state }
        return cards("search", "page" to "$page", "q" to query, "library" to if (libraryOnly) "1" else "0")
    }

    override fun getFilterList() = FilterList(LibraryOnly())

    private class LibraryOnly : Filter.CheckBox("Only what is already on the server")

    private suspend fun cards(path: String, vararg query: Pair<String, String>): MangasPage {
        val answer = call(path, *query)
        return MangasPage(answer.getJSONArray("series").objects().map(::manga), answer.getBoolean("more"))
    }

    private fun manga(card: JSONObject) = SManga.create().apply {
        val id = card.getLong("id")
        url = "$id"
        title = card.getString("title")
        author = card.getString("author").ifEmpty { null }
        description = card.getString("description").ifEmpty { null }
        thumbnail_url = "$baseUrl/api/ext/series/$id/cover"
        initialized = true
    }

    override suspend fun getMangaUpdate(
        manga: SManga,
        chapters: List<SChapter>,
        fetchDetails: Boolean,
        fetchChapters: Boolean,
    ): SMangaUpdate {
        val answer = call("series/${manga.url}")
        return SMangaUpdate(manga(answer.getJSONObject("series")), answer.getJSONArray("chapters").objects().map(::chapter))
    }

    private fun chapter(item: JSONObject) = SChapter.create().apply {
        url = item.getLong("id").toString()
        val number = item.getString("number")
        val title = item.getString("title")
        name = if (number.isEmpty()) title else "Ch. $number" + if (title.isEmpty()) "" else " - $title"
        chapter_number = item.getDouble("sort").toFloat()
        // Name and scanlator become the file name on the phone, so nothing that changes may go in them
    }

    override fun getMangaUrl(manga: SManga) = baseUrl

    override fun getChapterUrl(chapter: SChapter) = baseUrl

    // Reading and downloading

    /**
     * Waits for the server to have the chapter. Each question is a short request, so a long download
     * never runs into Mihon's time limits; Mihon shows its own progress meanwhile.
     */
    override suspend fun getPageList(chapter: SChapter): List<Page> {
        var answer = call("chapters/${chapter.url}/prepare", post = JSONObject())
        while (answer.getString("state") in WAITING) {
            delay(POLL_MS)
            answer = call("chapters/${chapter.url}/status")
        }
        if (answer.getString("state") != "ready") {
            throw IOException(answer.getString("error").ifEmpty { "The server can't get this chapter" })
        }
        if (answer.getJSONArray("pages").length() == 0) answer = call("chapters/${chapter.url}/status")
        return List(answer.getJSONArray("pages").length()) { i ->
            Page(i, "", "$baseUrl/api/ext/chapters/${chapter.url}/pages/$i")
        }
    }

    override suspend fun getImageUrl(page: Page): String = page.imageUrl!!

    // The server

    private suspend fun call(
        path: String,
        vararg query: Pair<String, String>,
        post: JSONObject? = null,
    ): JSONObject = withContext(Dispatchers.IO) {
        if (preferences.getString(TOKEN, "").isNullOrEmpty()) signIn()
        val request = request(path, query, post)
        var response = client.newCall(request).execute()
        if (response.code == 401) {
            response.close()
            signIn()
            response = client.newCall(request).execute()
        }
        response.use(::read)
    }

    private fun request(path: String, query: Array<out Pair<String, String>>, post: JSONObject?): Request {
        val url = "$baseUrl/api/ext/$path".toHttpUrlOrNull()
            ?: throw IOException("Set the server address in this extension's settings, starting with http:// or https://")
        val full = url.newBuilder().apply { query.forEach { (key, value) -> addQueryParameter(key, value) } }.build()
        return Request.Builder().url(full).apply { if (post != null) post(post.toString().toRequestBody(JSON)) }.build()
    }

    @Synchronized
    private fun signIn() {
        val username = preferences.getString(USERNAME, "").orEmpty()
        val password = preferences.getString(PASSWORD, "").orEmpty()
        if (username.isEmpty() || password.isEmpty()) {
            throw IOException("Enter your username and password in this extension's settings")
        }
        val body = JSONObject().put("username", username).put("password", password).put("device", Build.MODEL ?: "Android")
        preferences.edit().remove(TOKEN).commit()
        val token = client.newCall(request("login", emptyArray(), body)).execute().use(::read).getString("token")
        preferences.edit().putString(TOKEN, token).commit()
    }

    private fun read(response: Response): JSONObject {
        val answer = runCatching { JSONObject(response.body.string()) }.getOrNull()
        if (!response.isSuccessful) {
            throw IOException(answer?.optString("error")?.ifEmpty { null } ?: "The server answered ${response.code}")
        }
        return answer ?: throw IOException("That address is not a MangaStash server")
    }

    private fun JSONArray.objects() = List(length()) { getJSONObject(it) }

    // Settings

    override fun setupPreferenceScreen(screen: PreferenceScreen) {
        screen.addPreference(field(screen, ADDRESS, "Server address", "For example http://192.168.1.10:8010", InputType.TYPE_TEXT_VARIATION_URI))
        screen.addPreference(field(screen, USERNAME, "Username", "Your admin creates this for you", InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS))
        screen.addPreference(field(screen, PASSWORD, "Password", "Kept on this phone", InputType.TYPE_TEXT_VARIATION_PASSWORD))
    }

    private fun field(screen: PreferenceScreen, settingKey: String, label: String, hint: String, type: Int) =
        EditTextPreference(screen.context).apply {
            key = settingKey
            title = label
            val shown = { value: String? -> if (settingKey == PASSWORD || value.isNullOrBlank()) hint else value }
            summary = shown(preferences.getString(settingKey, ""))
            dialogTitle = label
            setOnBindEditTextListener { it.inputType = InputType.TYPE_CLASS_TEXT or type }
            // Any change means a different login, so the old token must go
            setOnPreferenceChangeListener { preference, value ->
                preferences.edit().remove(TOKEN).apply()
                preference.summary = shown(value as String)
                true
            }
        }

    private companion object {
        const val ADDRESS = "address"
        const val USERNAME = "username"
        const val PASSWORD = "password"
        const val TOKEN = "token"
        const val POLL_MS = 1000L
        val WAITING = setOf("queued", "working")
        val JSON = "application/json".toMediaType()
    }
}
