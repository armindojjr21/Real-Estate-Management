import React, { useMemo, useState } from "react";
import Chart from "react-apexcharts";
import { motion, AnimateSharedLayout } from "framer-motion";
import { UilTimes } from "@iconscout/react-unicons";
import "./OccupancyRateCard.css";

const OccupancyRateCard = ({ data, loading, error }) => {
  const [expanded, setExpanded] = useState(false);

  const occupancyData = useMemo(() => {
    if (!data?.units) return null;

    const totalUnits = data.units.length;
    const occupiedUnits = data.units.filter((unit) => unit.is_occupied === true).length;
    const unoccupiedUnits = totalUnits - occupiedUnits;
    const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

    return {
      occupiedUnits,
      unoccupiedUnits,
      totalUnits,
      occupancyRate,
    };
  }, [data]);

  if (loading) {
    return (
      <div className="OccupancyRateCard loading">Loading occupancy data...</div>
    );
  }

  if (error) {
    return <div className="OccupancyRateCard error">Error loading data</div>;
  }

  if (!occupancyData) {
    return <div className="OccupancyRateCard error">No occupancy data available</div>;
  }

  const chartOptions = {
    chart: {
      type: "donut",
      toolbar: {
        show: false,
      },
    },
    colors: ["#00D084", "#FF6B6B"],
    plotOptions: {
      pie: {
        donut: {
          size: "65%",
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "14px",
              fontFamily: "Trebuchet MS",
              color: "#8c8c8c",
            },
            value: {
              show: true,
              fontSize: "20px",
              fontFamily: "Trebuchet MS",
              color: "#333",
              fontWeight: 600,
            },
          },
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return Math.round(val) + "%";
      },
    },
    legend: {
      position: "bottom",
      fontSize: "12px",
      fontFamily: "Trebuchet MS",
      labels: {
        colors: "#8c8c8c",
      },
    },
    tooltip: {
      enabled: true,
      theme: "dark",
    },
  };

  const chartSeries = [
    occupancyData.occupiedUnits,
    occupancyData.unoccupiedUnits,
  ];

  return (
    <AnimateSharedLayout>
      {expanded ? (
        <ExpandedOccupancyCard
          data={occupancyData}
          chartOptions={chartOptions}
          chartSeries={chartSeries}
          setExpanded={() => setExpanded(false)}
        />
      ) : (
        <CompactOccupancyCard
          data={occupancyData}
          chartOptions={chartOptions}
          chartSeries={chartSeries}
          setExpanded={() => setExpanded(true)}
        />
      )}
    </AnimateSharedLayout>
  );
};

function CompactOccupancyCard({
  data,
  chartOptions,
  chartSeries,
  setExpanded,
}) {
  return (
    <motion.div
      className="CompactOccupancyCard"
      style={{
        background: "linear-gradient(180deg, #00D084 0%, #00c878 100%)",
        boxShadow: "0px 10px 20px 0px rgba(0, 208, 132, 0.2)",
      }}
      layoutId="expandableOccupancyCard"
      onClick={setExpanded}
    >
      <div className="occupancyHeader">
        <span className="occupancyTitle">Occupancy Rate</span>
        <span className="occupancyPercentage">{data.occupancyRate}%</span>
      </div>
      <div className="occupancyStats">
        <div className="stat">
          <span className="statLabel">Occupied</span>
          <span className="statValue">{data.occupiedUnits}</span>
        </div>
        <div className="stat">
          <span className="statLabel">Vacant</span>
          <span className="statValue">{data.unoccupiedUnits}</span>
        </div>
        <div className="stat">
          <span className="statLabel">Total</span>
          <span className="statValue">{data.totalUnits}</span>
        </div>
      </div>
    </motion.div>
  );
}

function ExpandedOccupancyCard({
  data,
  chartOptions,
  chartSeries,
  setExpanded,
}) {
  return (
    <motion.div
      className="ExpandedOccupancyCard"
      layoutId="expandableOccupancyCard"
      style={{
        background: "linear-gradient(180deg, #00D084 0%, #00c878 100%)",
        boxShadow: "0px 10px 20px 0px rgba(0, 208, 132, 0.2)",
      }}
    >
      <div className="closingDiv">
        <UilTimes onClick={setExpanded} />
      </div>
      <div className="expandedHeader">
        <h2>Occupancy Rate Analysis</h2>
      </div>
      <div className="chartContainer">
        <Chart
          type="donut"
          series={chartSeries}
          options={chartOptions}
          height={300}
        />
      </div>
      <div className="expandedStats">
        <div className="statItem">
          <div className="statColor occupied"></div>
          <span>Occupied Units: {data.occupiedUnits}</span>
        </div>
        <div className="statItem">
          <div className="statColor vacant"></div>
          <span>Vacant Units: {data.unoccupiedUnits}</span>
        </div>
        <div className="statItem">
          <span>Total Units: {data.totalUnits}</span>
        </div>
        <div className="statItem highlight">
          <span>Occupancy Rate: {data.occupancyRate}%</span>
        </div>
      </div>
      <div className="refreshButton">
        <button onClick={() => window.location.reload()}>Refresh Data</button>
      </div>
    </motion.div>
  );
}

export default OccupancyRateCard;
