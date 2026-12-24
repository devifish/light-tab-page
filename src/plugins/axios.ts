import Axios, { type AxiosRequestConfig } from "axios"

const axios = Axios.create({
  adapter: "fetch",
  timeout: 10000
})

/**
 * Fetch 默认按 UTF-8 读取文本，搜索建议和结果页需要兼容响应头指定的编码
 */
export const textResponse = {
  responseType: "arraybuffer",
  transformResponse(data: ArrayBuffer, headers) {
    const charset = headers.getContentType(/charset\s*=\s*["']?([^;"'\s]+)/i)?.[1]
    return new TextDecoder(charset).decode(data)
  }
} satisfies AxiosRequestConfig

export default axios
