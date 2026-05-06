
Module.register("MMM-ColdStorage", {

  defaults: {
    exampleContent: ""
  },

  /**
   * Apply the default styles.
   */
  getStyles() {
    return ["template.css"]
  },

  /**
   * Pseudo-constructor for our module. Initialize stuff here.
   */
  start() {
    this.chartData = [{ _time: '2026-04-25T20:30:00.000Z', _value: 5.1 }];

    this.sendSocketNotification("SETUP_QUERY_CLIENT", { token: this.config.token, org: this.config.org, url: this.config.url });

    this.updateGraph();

    setInterval(() => this.updateGraph(), 300000);
  },

  getScripts() {
    return [`modules/${this.name}/node_modules/chart.js/dist/chart.umd.js`,
            `modules/${this.name}/node_modules/date-fns/index.cjs`,
            `modules/${this.name}/node_modules/chartjs-adapter-date-fns/dist/chartjs-adapter-date-fns.bundle.js`,];
  },

  socketNotificationReceived: function (notification, payload) {
    if (notification === "UPDATE_CHART_DATA") {
      this.chartData = payload.data;
      this.updateDom()
    }
  },

  updateGraph() {
    this.sendSocketNotification("GET_CHART_DATA", { ids: [10234, 6173], config: this.config })
  },

  getDom() {
    console.log("whatever")
    // Create wrapper element
    const wrapperEl = document.createElement("div");
    wrapperEl.setAttribute("style", "position: relative; display: inline-block;");

    // Create chart canvas
    const canvasEl = document.createElement("canvas");
    canvasEl.width = 400;
    canvasEl.height = 225;
    canvasEl.setAttribute("style", "display: block");

    // Create Chart
    this.chart = new Chart(canvasEl.getContext("2d"),
      {
        type: 'line',
        data: {
          datasets: [{
            label: "Refrigerator",
            data: this.chartData[0],
            pointRadius: 0,
          }, {
            label: "Freezer 1",
            data: this.chartData[1],
            pointRadius: 0,
          }, {
            label: "Freezer 2",
            data: this.chartData[2],
            pointRadius: 0,
          }]
        },
        options: {
          responsive: false,
          parsing: {
            xAxisKey: "_time",
            yAxisKey: "_value"
          },
          scales: {
            xAxis: {
              type: 'time',
            },
            y: {
              min: -20,
              max: 50
            }
          },
        }
      });

    wrapperEl.appendChild(canvasEl);
    return wrapperEl;
  }
})
