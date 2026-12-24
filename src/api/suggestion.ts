import axios, { textResponse } from "@/plugins/axios"

interface BingSuggestionResponse {
  AS: {
    Results: { Suggests: { Txt: string }[] }[]
  }
}

/**
 * 百度返回回调文本，仅读取其中的建议数组
 */
export async function getBaiduSuggestion(keyword: string): Promise<string[]> {
  try {
    const { data } = await axios.get<string>("https://suggestion.baidu.com/su", {
      ...textResponse,
      params: {
        p: 3,
        ie: "UTF-8",
        cb: "",
        wd: keyword
      }
    })

    const jsonText = data.match(/s:\s*(\[.*?\])/)?.[1]
    return jsonText ? JSON.parse(jsonText) : []
  } catch {
    return []
  }
}

/**
 * 读取必应的首组搜索建议
 */
export async function getBingSuggestion(keyword: string): Promise<string[]> {
  try {
    const { data } = await axios.get<BingSuggestionResponse>("https://api.bing.com/qsonhs.aspx", {
      params: {
        type: "json",
        q: keyword
      }
    })

    const suggestions = data.AS.Results[0].Suggests
    return suggestions.map(item => item.Txt)
  } catch {
    return []
  }
}

/**
 * 仅提取 Google 建议中的关键词
 */
export async function getGoogleSuggestion(keyword: string): Promise<string[]> {
  try {
    const { data } = await axios.get<string>("https://suggestqueries.google.com/complete/search", {
      ...textResponse,
      params: {
        client: "gws-wiz",
        q: keyword,
        jsonp: ""
      }
    })

    const matches = data.matchAll(/\["(.*?)"/g)
    return Array.from(matches, item => item[1])
  } catch {
    return []
  }
}
