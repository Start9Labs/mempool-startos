ARG IMAGE

# Node.js's December 2026 security release (26.15.0); upstream's backend image still runs 26.12.1.
FROM node:26.15.0-bookworm-slim@sha256:4a5807762790d6e489c993634938788d597859e636be4c5219f4f3690119ba2f AS node

# Upstream's backend pins ws ~8.19.0; 8.23.3 fixes memory-exhaustion and crash DoSes in its server.
FROM node AS ws
WORKDIR /ws
RUN npm pack ws@8.23.3 \
  && node -e "const h='sha512-'+require('crypto').createHash('sha512').update(require('fs').readFileSync('ws-8.23.3.tgz')).digest('base64'); if (h !== 'sha512-ezVYJPCegmCKBHT601xMRCmEkPIfkpOPwDjbAtrqG2JTYl5BlJgC5EUDoHRCq81oSMoqA0Tr0S4pns1xtL+PSg==') process.exit(1)" \
  && tar xzf ws-8.23.3.tgz

FROM ${IMAGE}
USER root
COPY --from=node /usr/local/bin/node /usr/bin/node
RUN [ "$(node --version)" = v26.15.0 ]
RUN rm -rf /backend/package/node_modules/ws
COPY --from=ws --chown=1000:1000 /ws/package /backend/package/node_modules/ws
RUN [ "$(node -p "require('/backend/package/node_modules/ws/package.json').version")" = 8.23.3 ]
USER 1000
