/**
 * 売上データを月ごとに集計し、月次サマリーシートに書き込んで棒グラフを作成する
 * 毎朝9時のトリガーからも、手動でも実行可能
 */
function updateMonthlySummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // --- 売上データ読み込み ---
  const dataSheet = ss.getSheetByName('売上データ');
  if (!dataSheet) {
    throw new Error('「売上データ」シートが見つかりません。');
  }

  const lastRow = dataSheet.getLastRow();
  if (lastRow < 2) {
    Logger.log('売上データが存在しません。');
    return;
  }

  // 2行目以降（ヘッダー除く）を一括取得
  const rawData = dataSheet.getRange(2, 1, lastRow - 1, 4).getValues();

  // --- 月ごとに集計 ---
  // キー: "YYYY年M月"、値: { total: 合計金額, count: 件数 }
  const monthMap = {};

  rawData.forEach(row => {
    const dateVal = row[0];
    const amount  = row[3];

    // 日付セルが空または数値でない行はスキップ
    if (!dateVal || typeof amount !== 'number') return;

    const date = new Date(dateVal);
    if (isNaN(date.getTime())) return;

    const key = `${date.getFullYear()}年${date.getMonth() + 1}月`;

    if (!monthMap[key]) {
      monthMap[key] = { total: 0, count: 0, sortKey: date.getFullYear() * 100 + date.getMonth() + 1 };
    }
    monthMap[key].total += amount;
    monthMap[key].count += 1;
  });

  // 月の昇順にソート
  const sortedMonths = Object.keys(monthMap).sort(
    (a, b) => monthMap[a].sortKey - monthMap[b].sortKey
  );

  // --- 月次サマリーシートを作成 or 取得してクリア ---
  let summarySheet = ss.getSheetByName('月次サマリー');
  if (!summarySheet) {
    summarySheet = ss.insertSheet('月次サマリー');
  } else {
    summarySheet.clearContents();
    // 既存のグラフを削除（再描画するため）
    summarySheet.getCharts().forEach(chart => summarySheet.removeChart(chart));
  }

  // --- ヘッダー行を書き込む ---
  summarySheet.getRange(1, 1, 1, 3).setValues([['月', '合計売上', '件数']]);

  // --- 集計データを書き込む ---
  if (sortedMonths.length === 0) {
    Logger.log('集計対象のデータがありませんでした。');
    return;
  }

  const summaryRows = sortedMonths.map(month => [
    month,
    monthMap[month].total,
    monthMap[month].count,
  ]);
  summarySheet.getRange(2, 1, summaryRows.length, 3).setValues(summaryRows);

  // 合計売上列を通貨形式で表示
  summarySheet.getRange(2, 2, summaryRows.length, 1).setNumberFormat('¥#,##0');

  // --- 棒グラフを作成 ---
  // グラフの元データ範囲：月列 + 合計売上列
  const chartDataRange = summarySheet.getRange(1, 1, summaryRows.length + 1, 2);

  const chart = summarySheet.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(chartDataRange)
    .setOption('title', '月次売上推移')
    .setOption('hAxis.title', '月')
    .setOption('vAxis.title', '売上金額（円）')
    .setOption('legend', { position: 'none' })
    .setPosition(2, 5, 0, 0)   // 表の右隣（2行目・5列目）に配置
    .setNumRows(sortedMonths.length + 1)
    .setNumColumns(2)
    .build();

  summarySheet.insertChart(chart);

  Logger.log(`月次サマリーを更新しました（${sortedMonths.length}ヶ月分）`);
}

/**
 * 毎朝9時に updateMonthlySummary を自動実行するトリガーを登録する
 * ※ GASエディタでこの関数を一度だけ手動実行してください。
 *   重複登録を防ぐため、同名の既存トリガーは事前に削除します。
 */
function setDailyTrigger() {
  const functionName = 'updateMonthlySummary';

  // 既存の同名トリガーを削除（二重登録防止）
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === functionName)
    .forEach(t => ScriptApp.deleteTrigger(t));

  // 毎朝9時のトリガーを新規登録
  ScriptApp.newTrigger(functionName)
    .timeBased()
    .everyDays(1)
    .atHour(9)
    .create();

  Logger.log('毎朝9時の自動実行トリガーを登録しました。');
}
