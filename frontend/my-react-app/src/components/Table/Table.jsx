import React, { useEffect, useState } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { useAuth } from "../../context/AuthContext";
import "./Table.css";

const createData = (property) => ({
  id: property.id,
  name: property.name,
  units: property.units_count ?? 0,
  address: property.address,
  administrator: property.administrator_username ?? property.administrator,
});

export default function BasicTable() {
  const { authTokens } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      setError(null);

      if (!authTokens?.access) {
        setRows([]);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch("http://127.0.0.1:8000/", {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authTokens.access}`,
          },
        });

        if (!response.ok) {
          const data = await response.json().catch(() => null);
          setError(data?.detail || "Failed to load properties.");
          setRows([]);
          setLoading(false);
          return;
        }

        const data = await response.json();
        const properties = data.properties || [];
        setRows(properties.map(createData));
      } catch (fetchError) {
        setError(fetchError.message || "Network error");
        setRows([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [authTokens]);

  return (
    <div className="Table">
      <h3>Properties</h3>
      <TableContainer
        component={Paper}
        style={{ boxShadow: "0px 13px 20px 0px #80808029" }}
      >
        <Table sx={{ minWidth: 650 }} aria-label="property table">
          <TableHead>
            <TableRow>
              <TableCell>Property</TableCell>
              <TableCell align="left">Number of units</TableCell>
              <TableCell align="left">Address</TableCell>
              <TableCell align="left">Admin </TableCell>
              <TableCell align="left"></TableCell>
            </TableRow>
          </TableHead>
          <TableBody style={{ color: "white" }}>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5}>Loading properties...</TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={5}>{error}</TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>No properties available.</TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell component="th" scope="row">
                    {row.name}
                  </TableCell>
                  <TableCell align="left">{row.units}</TableCell>
                  <TableCell align="left">{row.address}</TableCell>
                  <TableCell align="left">{row.administrator}</TableCell>
                  <TableCell align="left" className="Details">
                    Details
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}
