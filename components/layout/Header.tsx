import React from 'react';
import HeaderClient from './HeaderClient';
import CategorySelector from './category-selector';

const Header = () => {
    return <HeaderClient categorySelector={<CategorySelector />} />;
};

export default Header;
