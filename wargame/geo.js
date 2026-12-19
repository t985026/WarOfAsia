/**
 * WarOfAsia 真實經緯度投影與高精細地理引擎 (geo.js)
 * -------------------------------------------------------------------------
 * 採用等距圓柱修正投影 (Equirectangular with cos(refLat) longitude scaling)，
 * 確保所有距離（公里）、海峽寬度、島嶼長寬比與飛彈射程圈皆符合真實比例。
 *
 * 支援：
 *  - 臺海與第一島鏈戰區：每格 30 km (46 x 34 hex)，涵蓋中國內陸火箭軍縱深至沖繩嘉手納
 *  - 烏俄戰場：每格 38 km (36 x 28 hex)，涵蓋白俄、烏克蘭全境、克里米亞與俄境後方
 */
window.WARGAME_GEO = (function () {
    const DEG_TO_RAD = Math.PI / 180;
    const KM_PER_DEG_LAT = 111.195;

    // 計算兩組經緯度間之球面真實距離 (km, Haversine)
    function haversineKm(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * DEG_TO_RAD;
        const dLon = (lon2 - lon1) * DEG_TO_RAD;
        const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * DEG_TO_RAD) * Math.cos(lat2 * DEG_TO_RAD) * Math.sin(dLon / 2) ** 2;
        return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
    }

    // 點是否在多邊形內 (Ray Casting; polygon = [[lon, lat], ...])
    function pointInPolygon(lon, lat, poly) {
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            const xi = poly[i][0], yi = poly[i][1];
            const xj = poly[j][0], yj = poly[j][1];
            const intersect = ((yi > lat) !== (yj > lat)) &&
                (lon < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-9) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    }

    // 點到折線最短距離 (km)
    function distToPolylineKm(lat, lon, line, cosRef) {
        let minD = Infinity;
        for (let i = 0; i < line.length - 1; i++) {
            const [x1, y1] = line[i];
            const [x2, y2] = line[i + 1];
            const px = lon * cosRef, py = lat;
            const ax = x1 * cosRef, ay = y1;
            const bx = x2 * cosRef, by = y2;
            const dx = bx - ax, dy = by - ay;
            const len2 = dx * dx + dy * dy;
            let t = len2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
            t = Math.max(0, Math.min(1, t));
            const cx = ax + t * dx, cy = ay + t * dy;
            const dDeg = Math.hypot(px - cx, py - cy);
            const dKm = dDeg * KM_PER_DEG_LAT;
            if (dKm < minD) minD = dKm;
        }
        return minD;
    }

    // 建立戰區投影物件 (odd-r pointy-top hex grid)
    // hexWidthKm = 相鄰同列兩格中心點之間的真實公里數 (sqrt(3) * hexRadiusKm)
    function createProjection(cfg) {
        const { cols, rows, hexWidthKm, originLon, originLat, refLat } = cfg;
        const cosRef = Math.cos(refLat * DEG_TO_RAD);
        const kmPerDegLon = KM_PER_DEG_LAT * cosRef;
        // pointy-top: 水平中心距 = W, 垂直列距 = W * sqrt(3)/2
        const rowStepKm = hexWidthKm * (Math.sqrt(3) / 2);

        function hexToLatLon(q, r) {
            const xKm = (q + 0.5 * (r & 1)) * hexWidthKm;
            const yKm = r * rowStepKm;
            return {
                lon: originLon + xKm / kmPerDegLon,
                lat: originLat - yKm / KM_PER_DEG_LAT
            };
        }

        function latLonToHexFloat(lat, lon) {
            const xKm = (lon - originLon) * kmPerDegLon;
            const yKm = (originLat - lat) * KM_PER_DEG_LAT;
            const r = yKm / rowStepKm;
            const rRound = Math.round(r);
            const q = xKm / hexWidthKm - 0.5 * (rRound & 1);
            return { q, r };
        }

        function latLonToHex(lat, lon) {
            const f = latLonToHexFloat(lat, lon);
            let bestQ = Math.max(0, Math.min(cols - 1, Math.round(f.q)));
            let bestR = Math.max(0, Math.min(rows - 1, Math.round(f.r)));
            // 在附近 3x3 精修最近格中心
            let bestDist = Infinity;
            for (let rr = Math.max(0, bestR - 1); rr <= Math.min(rows - 1, bestR + 1); rr++) {
                for (let qq = Math.max(0, bestQ - 1); qq <= Math.min(cols - 1, bestQ + 1); qq++) {
                    const ll = hexToLatLon(qq, rr);
                    const d = haversineKm(lat, lon, ll.lat, ll.lon);
                    if (d < bestDist) {
                        bestDist = d;
                        bestQ = qq;
                        bestR = rr;
                    }
                }
            }
            return { q: bestQ, r: bestR };
        }

        // 將經緯度轉成 Canvas 世界座標 (與 game.js 的 HEX_SIZE 對齊)
        function latLonToWorld(lat, lon, hexSize) {
            const worldWidthPerKm = (hexSize * Math.sqrt(3)) / hexWidthKm;
            const xKm = (lon - originLon) * kmPerDegLon;
            const yKm = (originLat - lat) * KM_PER_DEG_LAT;
            return {
                x: xKm * worldWidthPerKm,
                y: yKm * worldWidthPerKm
            };
        }

        function kmToWorldRadius(km, hexSize) {
            return km * ((hexSize * Math.sqrt(3)) / hexWidthKm);
        }

        function hexDistKm(q1, r1, q2, r2) {
            const a = hexToLatLon(q1, r1);
            const b = hexToLatLon(q2, r2);
            return haversineKm(a.lat, a.lon, b.lat, b.lon);
        }

        return {
            cols, rows, hexWidthKm, rowStepKm, originLon, originLat, refLat, cosRef,
            hexToLatLon, latLonToHex, latLonToHexFloat, latLonToWorld, kmToWorldRadius, hexDistKm
        };
    }

    // =========================================================================
    // 戰區一：臺海與第一島鏈高精度地理輪廓 (lon, lat)
    // 涵蓋：115.0°E ~ 129.1°E, 21.1°N ~ 29.0°N，每格 30 km (46 x 34)
    // =========================================================================
    const TAIWAN_GEO = {
        projection: createProjection({
            cols: 46,
            rows: 34,
            hexWidthKm: 30,
            originLon: 115.2,
            originLat: 28.9,
            refLat: 24.5
        }),
        // 精細向量多邊形 (lon, lat)
        polygons: {
            // 中國東南大陸 (浙江 -> 福建 -> 廣東，含內陸江西/安徽縱深)
            chinaMainland: [
                [114.0, 30.2], [122.2, 30.2], [122.05, 29.85], [121.92, 29.45],
                [121.65, 28.95], [121.45, 28.45], [121.15, 28.05], [120.78, 27.82],
                [120.52, 27.32], [120.22, 26.85], [119.95, 26.42], [119.62, 26.05],
                [119.65, 25.55], [119.45, 25.25], [119.05, 24.92], [118.65, 24.65],
                [118.18, 24.45], [117.85, 24.12], [117.52, 23.72], [117.18, 23.52],
                [116.72, 23.35], [116.25, 22.95], [115.65, 22.78], [114.85, 22.62],
                [114.0, 22.50]
            ],
            // 武夷山 / 戴雲山脈（福建江西交界山地帶）
            wuyiMountains: [
                [116.3, 28.3], [118.2, 28.0], [118.8, 27.0], [118.6, 25.6],
                [117.5, 24.8], [116.4, 25.2], [116.0, 26.5], [115.9, 27.6]
            ],
            // 臺灣本島真實輪廓（精確海岸拐點）
            taiwanMain: [
                [121.53, 25.30], [121.82, 25.20], [122.00, 25.01], [121.86, 24.82],
                [121.85, 24.58], [121.74, 24.32], [121.65, 24.00], [121.56, 23.65],
                [121.42, 23.22], [121.22, 22.80], [120.96, 22.45], [120.88, 22.02],
                [120.85, 21.90], [120.72, 21.95], [120.68, 22.25], [120.48, 22.48],
                [120.28, 22.63], [120.16, 22.95], [120.05, 23.15], [120.13, 23.45],
                [120.18, 23.75], [120.38, 24.08], [120.52, 24.30], [120.72, 24.58],
                [120.92, 24.85], [121.08, 25.05], [121.24, 25.13], [121.42, 25.22]
            ],
            // 中央山脈 & 雪山主脊（不可通行高山絕壁）
            taiwanHighPeaks: [
                [121.45, 24.52], [121.52, 24.18], [121.38, 23.75], [121.18, 23.38],
                [121.00, 23.02], [120.86, 22.68], [120.76, 22.72], [120.84, 23.12],
                [120.95, 23.52], [121.12, 23.95], [121.24, 24.38]
            ],
            // 中央山脈外圍丘陵/次山地（可通行但消耗高）
            taiwanFoothills: [
                [121.62, 24.72], [121.66, 24.25], [121.50, 23.72], [121.30, 23.20],
                [121.05, 22.60], [120.78, 22.42], [120.66, 22.78], [120.68, 23.28],
                [120.74, 23.78], [120.88, 24.28], [121.15, 24.68], [121.40, 24.88]
            ],
            // 離島與先島/沖繩群島
            kinmen:   [[118.28, 24.50], [118.49, 24.52], [118.47, 24.38], [118.27, 24.40]],
            matsu:    [[119.86, 26.25], [120.06, 26.25], [120.05, 26.10], [119.86, 26.10]],
            penghu:   [[119.45, 23.72], [119.72, 23.70], [119.68, 23.45], [119.42, 23.48]],
            pingtan:  [[119.68, 25.63], [119.89, 25.60], [119.85, 25.40], [119.65, 25.43]],
            zhoushan: [[121.95, 30.10], [122.45, 30.08], [122.40, 29.85], [121.95, 29.88]],
            yonaguni: [[122.92, 24.49], [123.06, 24.49], [123.05, 24.41], [122.92, 24.42]],
            ishigaki: [[123.95, 24.55], [124.36, 24.55], [124.34, 24.26], [123.95, 24.28]],
            miyako:   [[125.15, 24.92], [125.50, 24.90], [125.48, 24.68], [125.15, 24.70]],
            okinawa:  [
                [128.25, 26.86], [128.35, 26.68], [128.10, 26.42], [127.92, 26.22],
                [127.72, 26.07], [127.60, 26.18], [127.68, 26.42], [127.85, 26.65],
                [128.08, 26.82]
            ]
        },
        // 戰略參考線 (用於 Canvas 底圖繪製)
        lines: {
            medianLine: [[121.38, 26.50], [120.50, 25.50], [119.82, 24.60], [119.10, 23.70], [118.30, 22.80]],
            firstIslandChain: [[127.75, 26.35], [125.30, 24.80], [124.15, 24.40], [122.98, 24.45], [121.95, 25.00], [121.45, 23.00], [120.85, 21.85], [121.95, 20.50]],
            tamsuiRiver: [[121.41, 25.18], [121.50, 25.06], [121.56, 24.98]],
            zhuoshuiRiver: [[120.22, 23.85], [120.58, 23.82], [120.92, 23.80]],
            gaopingRiver: [[120.41, 22.47], [120.44, 22.72], [120.62, 22.95]]
        },
        // 真實紅色登陸海灘（Red Beaches — 依 Ian Easton 與國軍兩棲防禦分析）
        redBeaches: [
            { name: '林口/桃園觀音紅灘', lat: 24.98, lon: 121.22 },
            { name: '新竹南寮紅灘',      lat: 24.78, lon: 120.90 },
            { name: '臺中甲南/大安紅灘', lat: 24.35, lon: 120.52 },
            { name: '嘉義布袋紅灘',      lat: 23.52, lon: 120.28 },
            { name: '臺南喜樹/黃金海岸', lat: 22.94, lon: 120.17 },
            { name: '屏東加祿堂紅灘',    lat: 22.36, lon: 120.72 },
            { name: '宜蘭壯圍紅灘',      lat: 24.75, lon: 121.82 },
            { name: '平潭前沿出發灘頭',  lat: 25.52, lon: 119.79 }
        ],
        // 不可直接登陸之懸崖峭壁岸線 (如清水斷崖、北海岸峭壁、台東峭壁)
        cliffZones: [
            { lat: 24.30, lon: 121.70, radiusKm: 34 }, // 清水斷崖 / 蘇花峭壁
            { lat: 23.42, lon: 121.48, radiusKm: 32 }, // 花東海岸山脈峭壁
            { lat: 25.18, lon: 121.85, radiusKm: 26 }  // 東北角岩岸
        ],
        // 真實大都會格 (city) — 與紅灘錯開以保留真實海岸戰術結構
        cities: [
            { name: '臺北都會區', lat: 24.98, lon: 121.52 },
            { name: '臺中都會區', lat: 24.12, lon: 120.68 },
            { name: '高雄左營',   lat: 22.64, lon: 120.30 },
            { name: '花蓮市',     lat: 23.98, lon: 121.60 },
            { name: '臺東市',     lat: 22.76, lon: 121.15 },
            { name: '那霸/嘉手納', lat: 26.35, lon: 127.77 },
            { name: '寧波/舟山',  lat: 28.55, lon: 121.45 },
            { name: '溫州',       lat: 27.91, lon: 120.68 },
            { name: '福州',       lat: 26.07, lon: 119.30 },
            { name: '泉州',       lat: 24.90, lon: 118.60 },
            { name: '廈門',       lat: 24.48, lon: 118.09 },
            { name: '汕頭',       lat: 23.52, lon: 116.58 },
            { name: '南昌/樂平軸', lat: 28.45, lon: 116.65 }
        ],
        // 區域名稱查詢表（滑鼠懸停顯示真實地名/海域）
        regions: [
            { name: '臺北盆地', lat: 25.02, lon: 121.55, r: 42 },
            { name: '桃園臺地', lat: 24.98, lon: 121.22, r: 38 },
            { name: '新竹平原', lat: 24.78, lon: 120.96, r: 38 },
            { name: '蘇花/清水斷崖', lat: 24.32, lon: 121.70, r: 38 },
            { name: '臺中盆地', lat: 24.18, lon: 120.66, r: 40 },
            { name: '嘉南平原', lat: 23.22, lon: 120.28, r: 52 },
            { name: '高雄/屏東平原', lat: 22.62, lon: 120.42, r: 45 },
            { name: '恆春半島', lat: 22.02, lon: 120.78, r: 32 },
            { name: '中央山脈', lat: 23.75, lon: 121.15, r: 65 },
            { name: '花蓮/佳山', lat: 23.98, lon: 121.56, r: 35 },
            { name: '臺東縱谷', lat: 22.88, lon: 121.18, r: 40 },
            { name: '宜蘭蘭陽', lat: 24.74, lon: 121.74, r: 30 },
            { name: '澎湖群島', lat: 23.58, lon: 119.58, r: 28 },
            { name: '金門前線', lat: 24.45, lon: 118.38, r: 22 },
            { name: '馬祖前線', lat: 26.16, lon: 119.95, r: 22 },
            { name: '平潭島',   lat: 25.51, lon: 119.79, r: 26 },
            { name: '與那國島', lat: 24.45, lon: 122.99, r: 28 },
            { name: '石垣島',   lat: 24.40, lon: 124.16, r: 36 },
            { name: '宮古島',   lat: 24.80, lon: 125.30, r: 38 },
            { name: '沖繩本島/嘉手納', lat: 26.36, lon: 127.80, r: 65 },
            { name: '福州/閩東', lat: 26.08, lon: 119.28, r: 55 },
            { name: '廈門/泉州', lat: 24.65, lon: 118.25, r: 55 },
            { name: '福建內陸/永安', lat: 25.95, lon: 117.35, r: 75 },
            { name: '江西樂平/61基地縱深', lat: 28.40, lon: 117.10, r: 90 },
            { name: '浙南/溫州', lat: 27.95, lon: 120.55, r: 65 },
            { name: '粵東/汕頭', lat: 23.45, lon: 116.65, r: 65 },
            { name: '臺灣海峽北段', lat: 25.25, lon: 120.30, r: 80 },
            { name: '臺灣海峽中段', lat: 24.20, lon: 119.65, r: 90 },
            { name: '臺灣海峽南段', lat: 22.80, lon: 119.10, r: 95 },
            { name: '巴士海峽', lat: 21.55, lon: 121.25, r: 100 },
            { name: '宮古海峽', lat: 25.60, lon: 126.40, r: 110 },
            { name: '東海海域', lat: 27.20, lon: 123.50, r: 160 },
            { name: '菲律賓海/西太平洋', lat: 23.00, lon: 125.50, r: 300 }
        ]
    };

    // =========================================================================
    // 戰區二：烏俄戰爭高精度地理輪廓 (lon, lat)
    // 涵蓋：28.8°E ~ 43.2°E, 43.8°N ~ 52.8°N，每格 38 km (36 x 28)
    // =========================================================================
    const UKRAINE_GEO = {
        projection: createProjection({
            cols: 36,
            rows: 28,
            hexWidthKm: 38,
            originLon: 28.8,
            originLat: 52.7,
            refLat: 48.4
        }),
        polygons: {
            // 黑海 + 亞速海真實輪廓 (在範圍內為海域，其餘為陸地)
            blackSea: [
                [28.0, 43.0], [42.0, 43.0], [41.5, 44.2], [39.0, 44.6],
                [37.5, 44.9], [36.6, 45.25], [35.4, 45.0], [34.4, 44.42],
                [33.4, 44.55], [33.55, 45.2], [32.5, 45.4], [33.3, 45.95],
                [32.5, 46.15], [31.5, 46.55], [30.7, 46.45], [30.1, 45.85],
                [29.5, 45.2], [28.0, 44.5]
            ],
            azovSea: [
                [34.9, 46.1], [35.6, 46.45], [36.8, 46.75], [37.9, 47.05],
                [38.8, 47.12], [38.9, 46.8], [38.1, 46.5], [37.6, 45.65],
                [36.7, 45.35], [35.5, 45.32], [34.9, 45.75]
            ],
            // 克里米亞半島 (凸出於黑海與亞速海之間，北以彼列科普地峽相連)
            crimea: [
                [33.65, 46.12], [34.65, 45.98], [35.45, 45.30], [36.50, 45.38],
                [36.42, 45.05], [35.35, 44.95], [34.25, 44.42], [33.42, 44.55],
                [33.58, 45.15], [32.55, 45.38], [33.38, 45.92]
            ],
            // 白俄羅斯境內（西北邊界外）
            belarus: [
                [27.5, 53.5], [32.7, 53.5], [32.4, 52.1], [31.3, 51.45],
                [30.5, 51.35], [29.4, 51.55], [27.5, 51.7]
            ],
            // 俄羅斯本土（東北與東方國界外）
            russia: [
                [32.5, 53.5], [44.5, 53.5], [44.5, 43.0], [39.5, 44.5],
                [38.9, 46.8], [38.8, 47.15], [38.2, 47.35], [38.9, 47.85],
                [39.8, 48.25], [40.1, 49.2], [38.6, 50.05], [36.9, 50.32],
                [35.4, 50.85], [34.3, 51.65], [33.2, 52.25]
            ],
            // 北部波利西亞森林沼澤帶 (基輔北/車諾比/切爾尼戈夫)
            northernForest: [
                [28.5, 51.8], [33.5, 52.2], [33.6, 50.8], [31.5, 50.4],
                [29.8, 50.6], [28.5, 50.9]
            ],
            // 克里米亞南部山脈
            crimeanMountains: [
                [33.6, 44.65], [35.0, 44.95], [34.9, 44.70], [34.2, 44.45], [33.5, 44.55]
            ]
        },
        lines: {
            // 真實第聶伯河 (Dnipro River) 弧線
            dniproRiver: [
                [30.65, 51.55], [30.52, 50.45], [31.45, 49.75], [32.15, 49.42],
                [33.42, 49.06], [35.04, 48.46], [35.15, 47.82], [34.35, 47.55],
                [33.45, 46.85], [32.62, 46.63], [32.10, 46.52]
            ],
            // 2022–2026 前線參考線
            frontline2026: [
                [37.9, 49.8], [38.1, 48.9], [37.6, 48.1], [36.5, 47.7],
                [35.4, 47.5], [33.4, 46.75], [32.6, 46.60]
            ]
        },
        redBeaches: [
            { name: '敖德薩外灘', lat: 46.38, lon: 30.75 },
            { name: '金布恩沙嘴', lat: 46.72, lon: 31.95 },
            { name: '別爾江斯克岸灘', lat: 46.98, lon: 36.85 }
        ],
        cities: [
            { name: '基輔 (Kyiv)',       lat: 50.45, lon: 30.52 },
            { name: '切爾尼戈夫',         lat: 51.49, lon: 31.29 },
            { name: '蘇梅 (Sumy)',        lat: 50.91, lon: 34.80 },
            { name: '哈爾科夫 (Kharkiv)', lat: 49.99, lon: 36.23 },
            { name: '波爾塔瓦',           lat: 49.59, lon: 34.55 },
            { name: '第聶伯羅 (Dnipro)',  lat: 48.46, lon: 35.04 },
            { name: '扎波羅熱',           lat: 47.84, lon: 35.14 },
            { name: '克里維里赫',         lat: 47.91, lon: 33.39 },
            { name: '頓涅茨克',           lat: 48.01, lon: 37.80 },
            { name: '巴赫穆特/克拉馬托爾斯克', lat: 48.68, lon: 37.80 },
            { name: '馬里烏波爾',         lat: 47.10, lon: 37.55 },
            { name: '梅利托波爾',         lat: 46.84, lon: 35.37 },
            { name: '赫爾松 (Kherson)',   lat: 46.64, lon: 32.62 },
            { name: '尼古拉耶夫',         lat: 46.97, lon: 31.99 },
            { name: '敖德薩 (Odesa)',     lat: 46.48, lon: 30.73 },
            { name: '塞凡堡 (Sevastopol)', lat: 44.61, lon: 33.52 },
            { name: '辛菲羅波爾',         lat: 44.95, lon: 34.10 },
            { name: '別爾哥羅德 (俄)',    lat: 50.60, lon: 36.59 },
            { name: '庫斯克 (俄)',        lat: 51.73, lon: 36.19 },
            { name: '羅斯托夫 (俄)',      lat: 47.23, lon: 39.72 },
            { name: '戈梅利 (白俄)',      lat: 52.43, lon: 30.98 }
        ],
        regions: [
            { name: '基輔州', lat: 50.45, lon: 30.52, r: 75 },
            { name: '哈爾科夫州', lat: 49.95, lon: 36.25, r: 85 },
            { name: '頓巴斯戰區', lat: 48.35, lon: 37.90, r: 105 },
            { name: '第聶伯羅州', lat: 48.46, lon: 35.04, r: 85 },
            { name: '扎波羅熱前線', lat: 47.60, lon: 35.40, r: 80 },
            { name: '赫爾松/第聶伯河口', lat: 46.65, lon: 32.85, r: 75 },
            { name: '敖德薩走廊', lat: 46.48, lon: 30.73, r: 75 },
            { name: '克里米亞半島', lat: 45.20, lon: 34.30, r: 115 },
            { name: '白俄羅斯境內', lat: 52.10, lon: 30.50, r: 120 },
            { name: '庫斯克/別爾哥羅德(俄)', lat: 51.00, lon: 36.80, r: 120 },
            { name: '羅斯托夫/俄南軍區', lat: 47.60, lon: 40.30, r: 140 },
            { name: '亞速海', lat: 46.10, lon: 36.60, r: 110 },
            { name: '黑海', lat: 44.80, lon: 31.20, r: 220 }
        ]
    };

    function getRegionName(geoPack, lat, lon, country = 'sea') {
        let best = null, bestD = Infinity;
        for (const r of geoPack.regions) {
            const d = haversineKm(lat, lon, r.lat, r.lon);
            if (d <= r.r && d < bestD) {
                bestD = d;
                best = r.name;
            }
        }
        if (best) return best;
        if (country === 'tw') return '臺灣本島';
        if (country === 'cn') return '中國大陸東南';
        if (country === 'jp') return '日本琉球/先島諸島';
        if (country === 'ua') return '烏克蘭境內';
        if (country === 'ru') return '俄羅斯境內';
        if (country === 'by') return '白俄羅斯境內';
        return '公海 / 戰區空域';
    }

    // 建構高精細臺海地形網格
    function buildTaiwanTerrainGrid() {
        const pack = TAIWAN_GEO;
        const proj = pack.projection;
        const p = pack.polygons;
        const map = [];

        for (let r = 0; r < proj.rows; r++) {
            const row = [];
            for (let q = 0; q < proj.cols; q++) {
                const { lat, lon } = proj.hexToLatLon(q, r);
                let terrain = 'deep_sea';
                let country = 'sea'; // 'tw' | 'cn' | 'jp' | 'sea'
                let control = null;  // 'blue' | 'red' | 'neutral' | null
                let capturableLand = false;

                const inChina = pointInPolygon(lon, lat, p.chinaMainland) ||
                                pointInPolygon(lon, lat, p.pingtan) ||
                                pointInPolygon(lon, lat, p.zhoushan);
                const inTaiwan = pointInPolygon(lon, lat, p.taiwanMain);
                const inPenghu = pointInPolygon(lon, lat, p.penghu);
                const inKinmen = pointInPolygon(lon, lat, p.kinmen);
                const inMatsu = pointInPolygon(lon, lat, p.matsu);
                const inJapan = pointInPolygon(lon, lat, p.okinawa) ||
                                pointInPolygon(lon, lat, p.miyako) ||
                                pointInPolygon(lon, lat, p.ishigaki) ||
                                pointInPolygon(lon, lat, p.yonaguni);

                if (inTaiwan) {
                    country = 'tw';
                    control = 'blue';
                    capturableLand = true;
                    if (pointInPolygon(lon, lat, p.taiwanHighPeaks)) {
                        terrain = 'mountain_peak';
                        capturableLand = false;
                    } else if (pointInPolygon(lon, lat, p.taiwanFoothills)) {
                        terrain = (lon > 121.0 && lat > 23.1 && lat < 24.4) ? 'mountain' : 'forest';
                    } else {
                        terrain = 'plain';
                    }
                } else if (inPenghu || inKinmen || inMatsu) {
                    country = 'tw';
                    control = 'blue';
                    capturableLand = true;
                    terrain = 'red_beach';
                } else if (inJapan) {
                    country = 'jp';
                    control = 'allied';
                    capturableLand = true;
                    terrain = 'plain';
                } else if (inChina) {
                    country = 'cn';
                    control = 'red';
                    capturableLand = true;
                    terrain = pointInPolygon(lon, lat, p.wuyiMountains) ? 'mountain' : 'mainland';
                } else {
                    // 海域深淺：臺灣海峽屬大陸棚淺海 (coastal)，臺灣東部外海驟降為深海 (deep_sea)
                    const inStraitShelf = (lon >= 116.5 && lon <= 121.6 && lat >= 22.4 && lat <= 28.5 &&
                        lon < (121.3 + (lat - 24.5) * 0.45));
                    terrain = inStraitShelf ? 'coastal' : 'deep_sea';
                }

                row.push({
                    q, r, lat, lon, terrain, country, control, capturableLand,
                    regionName: getRegionName(pack, lat, lon, country),
                    facility: null, owner: null, integrity: 100, unit: null
                });
            }
            map.push(row);
        }

        // 確保關鍵離島與先島群島至少各佔有 1 格精準陸地（避免小島落在六邊形邊角漏掉）
        const guaranteedIslands = [
            { lat: 24.45, lon: 118.38, terrain: 'red_beach', country: 'tw', control: 'blue', name: '金門島' },
            { lat: 26.16, lon: 119.95, terrain: 'cliff',     country: 'tw', control: 'blue', name: '馬祖列島' },
            { lat: 23.57, lon: 119.58, terrain: 'red_beach', country: 'tw', control: 'blue', name: '澎湖馬公' },
            { lat: 25.51, lon: 119.79, terrain: 'red_beach', country: 'cn', control: 'red',  name: '平潭島' },
            { lat: 24.45, lon: 123.00, terrain: 'plain',     country: 'jp', control: 'allied', name: '與那國島' },
            { lat: 24.38, lon: 124.16, terrain: 'plain',     country: 'jp', control: 'allied', name: '石垣島' },
            { lat: 24.80, lon: 125.30, terrain: 'plain',     country: 'jp', control: 'allied', name: '宮古島' },
            { lat: 26.35, lon: 127.77, terrain: 'city',      country: 'jp', control: 'allied', name: '沖繩嘉手納' }
        ];
        for (const isl of guaranteedIslands) {
            const { q, r } = proj.latLonToHex(isl.lat, isl.lon);
            const t = map[r][q];
            t.terrain = isl.terrain;
            t.country = isl.country;
            t.control = isl.control;
            t.capturableLand = true;
            t.regionName = isl.name;
        }

        // 套用臺灣懸崖岩岸（不可直接搶灘）
        for (const cz of pack.cliffZones) {
            for (let r = 0; r < proj.rows; r++) {
                for (let q = 0; q < proj.cols; q++) {
                    const t = map[r][q];
                    if (t.country === 'tw' && t.terrain !== 'mountain_peak') {
                        if (haversineKm(t.lat, t.lon, cz.lat, cz.lon) <= cz.radiusKm) {
                            t.terrain = 'cliff';
                        }
                    }
                }
            }
        }

        // 標註真實紅色登陸海灘 (Red Beaches)
        for (const rb of pack.redBeaches) {
            const { q, r } = proj.latLonToHex(rb.lat, rb.lon);
            const t = map[r][q];
            if (t.country !== 'sea' && t.terrain !== 'mountain_peak') {
                t.terrain = 'red_beach';
                t.regionName = rb.name;
                t.capturableLand = true;
            }
        }

        // 標註真實都會區
        for (const c of pack.cities) {
            const { q, r } = proj.latLonToHex(c.lat, c.lon);
            const t = map[r][q];
            if (t.country !== 'sea' && t.terrain !== 'mountain_peak') {
                t.terrain = 'city';
                t.regionName = c.name;
                t.capturableLand = true;
            }
        }

        // 檢查相鄰是否有海域，為沿岸陸地標記 isCoastalLand
        for (let r = 0; r < proj.rows; r++) {
            for (let q = 0; q < proj.cols; q++) {
                const t = map[r][q];
                t.isCoastalLand = false;
                if (t.country === 'sea') continue;
                const dirs = (r & 1) ? [[-1,0],[1,0],[0,-1],[1,-1],[0,1],[1,1]] : [[-1,0],[1,0],[-1,-1],[0,-1],[-1,1],[0,1]];
                for (const [dq, dr] of dirs) {
                    const nr = r + dr, nq = q + dq;
                    if (nr >= 0 && nr < proj.rows && nq >= 0 && nq < proj.cols && map[nr][nq].country === 'sea') {
                        t.isCoastalLand = true;
                        break;
                    }
                }
            }
        }

        return map;
    }

    // 建構高精細烏俄地形網格
    function buildUkraineTerrainGrid() {
        const pack = UKRAINE_GEO;
        const proj = pack.projection;
        const p = pack.polygons;
        const map = [];

        for (let r = 0; r < proj.rows; r++) {
            const row = [];
            for (let q = 0; q < proj.cols; q++) {
                const { lat, lon } = proj.hexToLatLon(q, r);
                let terrain = 'steppe';
                let country = 'ua';
                let control = 'blue';
                let capturableLand = true;

                const inCrimea = pointInPolygon(lon, lat, p.crimea);
                const inBlackSea = !inCrimea && pointInPolygon(lon, lat, p.blackSea);
                const inAzov = !inCrimea && pointInPolygon(lon, lat, p.azovSea);
                const inBelarus = pointInPolygon(lon, lat, p.belarus);
                const inRussia = !inBlackSea && !inAzov && pointInPolygon(lon, lat, p.russia);

                if (inBlackSea) {
                    terrain = lat < 45.6 ? 'deep_sea' : 'coastal';
                    country = 'sea';
                    control = null;
                    capturableLand = false;
                } else if (inAzov) {
                    terrain = 'coastal';
                    country = 'sea';
                    control = null;
                    capturableLand = false;
                } else if (inCrimea) {
                    country = 'ua';
                    control = 'red';
                    terrain = pointInPolygon(lon, lat, p.crimeanMountains) ? 'mountain' : 'plain';
                } else if (inBelarus) {
                    country = 'by';
                    control = 'red';
                    terrain = 'belarus';
                } else if (inRussia) {
                    country = 'ru';
                    control = 'red';
                    terrain = 'mainland';
                } else {
                    country = 'ua';
                    terrain = pointInPolygon(lon, lat, p.northernForest) ? 'forest' : 'steppe';
                    // 烏東頓巴斯部分預設紅控
                    if (lon > 37.65 && lat < 49.6 && lat > 46.9) control = 'red';
                    else if (lat < 47.4 && lon > 33.4 && lon < 38.2) control = 'red';
                    else control = 'blue';
                }

                // 第聶伯河河道
                if (country !== 'sea') {
                    const dRiver = distToPolylineKm(lat, lon, pack.lines.dniproRiver, proj.cosRef);
                    if (dRiver <= 17 && lat >= 46.55 && lat <= 51.45) {
                        terrain = 'river';
                    }
                }

                row.push({
                    q, r, lat, lon, terrain, country, control, capturableLand,
                    regionName: getRegionName(pack, lat, lon, country),
                    facility: null, owner: null, integrity: 100, unit: null
                });
            }
            map.push(row);
        }

        // 標註真實城市（覆蓋河道避免基輔/第聶伯羅變純河格）
        for (const c of pack.cities) {
            const { q, r } = proj.latLonToHex(c.lat, c.lon);
            const t = map[r][q];
            if (t.country !== 'sea') {
                t.terrain = 'city';
                t.regionName = c.name;
            }
        }
        // 標註紅灘
        for (const rb of pack.redBeaches) {
            const { q, r } = proj.latLonToHex(rb.lat, rb.lon);
            const t = map[r][q];
            if (t.country !== 'sea') {
                t.terrain = 'red_beach';
                t.regionName = rb.name;
            }
        }
        // 確保刻赤海峽橋梁格為可通行之海峽連接點
        const kerch = proj.latLonToHex(45.30, 36.51);
        map[kerch.r][kerch.q].terrain = 'coastal';
        map[kerch.r][kerch.q].regionName = '刻赤海峽';

        return map;
    }

    return {
        haversineKm,
        pointInPolygon,
        createProjection,
        taiwan: TAIWAN_GEO,
        ukraine: UKRAINE_GEO,
        buildTaiwanTerrainGrid,
        buildUkraineTerrainGrid
    };
})();
