// components/CategoryFilter.tsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const categories = [
  'All',
  'Accident',
  'Fighting',
  'Rioting',
  'Theft',
  'Vandalism',
  'Fire',
  'Medical Emergency',
  'Other'
];

const CategoryFilter: React.FC = () => {
  const location = useLocation();
  
  return (
    <div className="category-filter">
      <h3>Filter by Category</h3>
      <ul className="category-list">
        {categories.map((category) => {
          const linkTo = category === 'All' ? '/' : `/category/${category.toLowerCase()}`;
          const isActive = location.pathname === linkTo || 
                          (category !== 'All' && location.pathname.includes(`/category/${category.toLowerCase()}`));
          
          return (
            <li key={category} className={isActive ? 'active' : ''}>
              <Link to={linkTo}>{category}</Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default CategoryFilter;