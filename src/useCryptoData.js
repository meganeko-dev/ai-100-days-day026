import { useState, useEffect } from 'react';
import axios from 'axios';
import * as ss from 'simple-statistics';

export const useCryptoData = (coinId = 'bitcoin', days = 30) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // APIから過去データを取得
        const response = await axios.get(
          `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart`,
          { params: { vs_currency: 'jpy', days: days, interval: 'daily' } }
        );

        const rawData = response.data.prices;

        // 1. 整形
        const formattedData = rawData.map(([timestamp, price]) => ({
          date: new Date(timestamp).toLocaleDateString().slice(5),
          timestamp,
          price: Math.floor(price),
          type: 'history'
        }));

        // 2. 回帰分析で未来を計算
        const regressionData = formattedData.map((d, i) => [i, d.price]);
        const { m, b } = ss.linearRegression(regressionData);
        const predict = (x) => m * x + b;

        // 3. 未来データを生成 (7日分)
        const lastDayIndex = formattedData.length - 1;
        const lastTimestamp = formattedData[lastDayIndex].timestamp;
        const futureData = [];

        for (let i = 1; i <= 7; i++) {
          const nextTimestamp = lastTimestamp + i * 24 * 60 * 60 * 1000;
          futureData.push({
            date: new Date(nextTimestamp).toLocaleDateString().slice(5),
            timestamp: nextTimestamp,
            price: null,
            predicted: Math.floor(predict(lastDayIndex + i)),
            type: 'forecast'
          });
        }

        // 過去データにも予測線を追加
        const historyWithTrend = formattedData.map((d, i) => ({
          ...d,
          predicted: Math.floor(predict(i))
        }));

        setData([...historyWithTrend, ...futureData]);
        setLoading(false);

      } catch (err) {
        console.error(err);
        setError('データ取得失敗 (API制限の可能性があります)');
        setLoading(false);
      }
    };

    fetchData();
  }, [coinId, days]);

  return { data, loading, error };
};