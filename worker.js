import { chunk } from './terrain.js';
self.onmessage = ({ data }) => {
  const result = chunk(...data);
  postMessage(
    result,
    Object.values(result)
      .filter(ArrayBuffer.isView)
      .map((a) => a.buffer),
  );
};
