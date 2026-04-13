import React, { useState } from 'react';
import { Search, MapPin, Droplets } from 'lucide-react';

function SearchDonor() {
  const [search, setSearch] = useState({ bloodGroup: '', location: '' });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDonors = async (query = '') => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/donors/search${query}`);
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Error fetching donors:', error);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchDonors();
  }, []);

  const handleSearch = () => {
    const query = `?bloodGroup=${encodeURIComponent(search.bloodGroup)}&location=${encodeURIComponent(search.location)}`;
    fetchDonors(query);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="search-page section-container">
      <div className="section-header">
        <h2>Find a <span>Donor</span></h2>
        <p>Thousands of donors are ready to help. Search by blood group or location.</p>
      </div>

      <div className="filter-bar">
        <div className="filter-item">
          <Droplets size={20} color="var(--text-muted)" />
          <select
            className="filter-input"
            value={search.bloodGroup}
            onChange={(e) => setSearch({ ...search, bloodGroup: e.target.value })}
            onKeyDown={handleKeyPress}
          >
            <option value="">Any Blood Group</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
          </select>
        </div>
        <div className="filter-item">
          <MapPin size={20} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search by location..."
            className="filter-input"
            value={search.location}
            onChange={(e) => setSearch({ ...search, location: e.target.value })}
            onKeyDown={handleKeyPress}
          />
        </div>
        <button
          className="btn-primary"
          style={{ border: 'none', cursor: 'pointer' }}
          onClick={handleSearch}
        >
          Search Now
        </button>
      </div>

      <div className="results-list">
        <h3 style={{ marginBottom: '1.5rem', fontWeight: 700, color: 'var(--secondary)' }}>Available Donors Nearby</h3>
        {loading ? (
          <p>Loading donors...</p>
        ) : results.length > 0 ? (
          results.map(donor => (
            <div key={donor._id} className="donor-card">
              <div className="donor-info">
                <h3>{donor.name}</h3>
                <p>{donor.location}</p>
              </div>
              <div className="blood-type-badge">{donor.bloodGroup}</div>
            </div>
          ))
        ) : (
          <p>No donors found. Try a different search.</p>
        )}
      </div>
    </div>

  );
}

export default SearchDonor;
