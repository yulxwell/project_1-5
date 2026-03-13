import { ETF_DATABASE } from './src/data/etfDatabase';
import * as fs from 'fs';

const data = JSON.stringify(ETF_DATABASE, null, 2);
fs.writeFileSync('etf_data_dump.json', data);
console.log('✅ etf_data_dump.json 생성 완료!');
