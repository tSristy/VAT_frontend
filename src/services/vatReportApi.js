import { api } from '../utils/api.service'

export async function fetchVatReportHtml(reportType, params = {}) {
  // GET /api/reports/:reportType/html
  const response = await api.get(`/reports/${reportType}/html`, {
    params,
    headers: {
      'Accept': 'text/html'
    }
  })

  if (!response.success) {
    throw new Error(response.message || "Failed to fetch report HTML")
  }

  // The API service will return the HTML string directly if it is not JSON
  return response.data
}
