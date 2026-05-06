const NodeHelper = require("node_helper")
const { InfluxDB } = require('@influxdata/influxdb-client');

const query = (id) => `
from(bucket: "Cold_Storage")
  |> range(start: -12h, stop: now())
  |> filter(fn: (r) => r["_measurement"] == "Acurite-515")
  |> filter(fn: (r) => r["_field"] == "temperature_F")
  |> filter(fn: (r) => r["channel"] == "AF" or r["channel"] == "AR")
  |> filter(fn: (r) => r["id"] == "${id}")
  |> aggregateWindow(every: 5m, fn: mean, createEmpty: false)
  |> yield(name: "mean")
`

const query2 = (id) => `
from(bucket: "Cold_Storage")
  |> range(start: -12h, stop: now())
  |> filter(fn: (r) => r["_measurement"] == "Acurite-606TX")
  |> filter(fn: (r) => r["_field"] == "temperature_C")
  |> filter(fn: (r) => r["id"] == "${id}")
  |> aggregateWindow(every: 5m, fn: mean, createEmpty: false)
  |> yield(name: "mean")
`

module.exports = NodeHelper.create({
  async socketNotificationReceived(notification, payload) {
    console.log("Getting data.");
    if (notification === "GET_CHART_DATA") {
      var data0 = await this.queryApi.collectRows(query(payload.ids[0]));
      var data1 = await this.queryApi.collectRows(query(payload.ids[1]));
      var data3 = await this.queryApi.collectRows(query2(70));
      this.sendSocketNotification("UPDATE_CHART_DATA", { data: [data0, data1, data3] })
    }
    else if (notification === "SETUP_QUERY_CLIENT") {
      this.token = payload.token;
      this.org = payload.org;
      this.client = new InfluxDB({ url: payload.url, token: this.token });
      this.queryApi = this.client.getQueryApi(this.org);
    }
  }
});
