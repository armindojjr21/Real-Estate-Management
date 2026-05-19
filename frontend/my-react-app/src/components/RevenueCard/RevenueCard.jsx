import React, { useMemo } from "react";
import Chart from "react-apexcharts";
import { motion, AnimateSharedLayout } from "framer-motion";
import { UilTimes, UilMoneyWithdrawal } from "@iconscout/react-unicons";
import "./RevenueCard.css";

const RevenueCard = ({ data, loading, error }) => {
  const expectedRevenue = useMemo(() => {
    if (!data?.leases) return 0;
    return data.leases.reduce(
      (sum, lease) => sum + (Number(lease.monthly_rent) || 0),
      0
    );
  }, [data]);

  const actualRevenue = useMemo(() => {
    if (!data?.confirmed_payments) return 0;
    return data.confirmed_payments.reduce(
      (sum, payment) => sum + (Number(payment.amount_paid) || 0),
      0
    );
  }, [data]);

  const achievementRate = expectedRevenue > 0
    ? Math.round((actualRevenue / expectedRevenue) * 100)
    : 0;

  if (loading) {
    return <div className="RevenueCard loading">Loading revenue data...</div>;
  }

  if (error) {
    return <div className="RevenueCard error">Error loading revenue data</div>;
  }

  if (!data) {
    return <div className="RevenueCard error">No revenue data available</div>;
  }

  const chartOptions = {
    chart: {
      type: "bar",
      toolbar: {
        show: false,
      },
    },
    colors: ["#FF919D", "#00D084"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "55%",
        endingShape: "rounded",
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    xaxis: {
      categories: ["Expected", "Actual"],
    },
    yaxis: {
      title: {
        text: "Revenue",
      },
    },
    fill: {
      opacity: 1,
    },
    tooltip: {
      y: {
        formatter: function (val) {
          return "$" + Number(val).toLocaleString();
        },
      },
    },
  };

  const chartSeries = [
    {
      name: "Revenue",
      data: [expectedRevenue, actualRevenue],
    },
  ];

  return (
    <AnimateSharedLayout>
      <motion.div
        className="CompactRevenueCard"
        style={{
          background: "linear-gradient(180deg, #FF919D 0%, #FC929D 100%)",
          boxShadow: "0px 10px 20px 0px #FDC0C7",
        }}
        layoutId="expandableRevenueCard"
      >
        <div className="revenueHeader">
          <div>
            <span className="revenueTitle">Revenue</span>
            <span className="revenueSubtitle">Expected vs Actual</span>
          </div>
          <div className="revenueIcon">
            <UilMoneyWithdrawal />
          </div>
        </div>

        <div className="revenueValues">
          <div className="stat">
            <span className="statLabel">Expected</span>
            <span className="statValue">${expectedRevenue.toLocaleString()}</span>
          </div>
          <div className="stat">
            <span className="statLabel">Actual</span>
            <span className="statValue">${actualRevenue.toLocaleString()}</span>
          </div>
          <div className="stat achievement">
            <span className="statLabel">Achievement</span>
            <span className={achievementRate >= 100 ? "positive" : "negative"}>
              {achievementRate}%
            </span>
          </div>
        </div>

        <div className="chartContainer">
          <Chart
            type="bar"
            series={chartSeries}
            options={chartOptions}
            height={240}
          />
        </div>
      </motion.div>
    </AnimateSharedLayout>
  );
};

export default RevenueCard;
