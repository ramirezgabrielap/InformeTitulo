import puppeteer from 'puppeteer-core'
import type { ReportPdfQuery } from '../../../shared/schemas/reportPdfSchema'

const RENDER_TIMEOUT = 30_000
const CHART_SETTLE_MS = 1200
const LANDSCAPE_PRINTABLE_WIDTH = 1047

function toCookies(cookieHeader: string, domain: string) {
  return cookieHeader
    .split(';')
    .map(part => part.trim())
    .filter(Boolean)
    .map((part) => {
      const separator = part.indexOf('=')
      return { name: part.slice(0, separator), value: part.slice(separator + 1), domain, path: '/' }
    })
}

export async function renderReportPdf(origin: string, cookieHeader: string, query: ReportPdfQuery) {
  const url = new URL(`/reports/${query.report}`, origin)
  if (query.month) url.searchParams.set('month', query.month)
  const browser = await puppeteer.launch({ channel: 'chrome', headless: true })
  try {
    await browser.setCookie(...toCookies(cookieHeader, url.hostname))
    const page = await browser.newPage()
    await page.setViewport({ width: LANDSCAPE_PRINTABLE_WIDTH, height: 900 })
    await page.emulateMediaType('print')
    await page.goto(url.href, { waitUntil: 'networkidle2', timeout: RENDER_TIMEOUT })
    await page.waitForSelector('[data-report-ready]', { timeout: RENDER_TIMEOUT })
    await new Promise(resolve => setTimeout(resolve, CHART_SETTLE_MS))
    return await page.pdf({
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: { top: '12mm', right: '10mm', bottom: '12mm', left: '10mm' }
    })
  }
  finally {
    await browser.close()
  }
}
