import React, { useEffect, useState } from "react";
import "./Cards.css";
import { cardsData } from "../../Data/Data";
import { useAuth } from "../../context/AuthContext";

import Card from "../Card/Card";
import OccupancyRateCard from "../OccupancyRateCard/OccupancyRateCard";
import RevenueCard from "../RevenueCard/RevenueCard";

const Cards = () => {
  const { authTokens } = useAuth();
  const [indexData, setIndexData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!authTokens?.access) {
        setIndexData(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await fetch("http://127.0.0.1:8000/", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authTokens.access}`,
          },
        });

        if (!response.ok) {
          const responseData = await response.json().catch(() => null);
          throw new Error(responseData?.detail || "Failed to load dashboard data.");
        }

        const data = await response.json();
        setIndexData(data);
      } catch (fetchError) {
        setError(fetchError.message || "Failed to load dashboard data.");
        setIndexData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [authTokens]);

  const filteredCards = cardsData.filter(
    (card) => card.title !== "Sales" && card.title !== "Revenue"
  );

  return (
    <div className="Cards">
      <div className="parentContainer">
        <OccupancyRateCard data={indexData} loading={loading} error={error} />
      </div>
      <div className="parentContainer">
        <RevenueCard data={indexData} loading={loading} error={error} />
      </div>
      {filteredCards.map((card, id) => {
        return (
          <div className="parentContainer" key={id}>
            <Card
              title={card.title}
              color={card.color}
              barValue={card.barValue}
              value={card.value}
              png={card.png}
              series={card.series}
            />
          </div>
        );
      })}
    </div>
  );
};

export default Cards;
