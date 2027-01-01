import { Product, ProductCategory } from "@/sanity.types";
import { sanityFetch } from "./live";

export const getAllProducts = async () => {
    const query = `*[_type == "product"] | order(_createdAt desc){_id, title, price, image}`;
    const products = await sanityFetch({ query: query });
    return products.data as Product[];
  };
  
  export const getAllCategories = async () => {
    const query = `*[_type == "productCategory" && defined(slug.current)] | order(title asc){_id, title, slug}`;
    const categories = await sanityFetch({ query: query });
    return categories.data as ProductCategory[];
  };
  
  export const getCategoryBySlug = async (slug: string) => {
    const query = `*[_type == "productCategory" && slug.current == $slug][0]`;
    const category = await sanityFetch({ query: query, params: { slug } });
    return category.data as ProductCategory;
  };
  
  export const getProductsByCategorySlug = async (slug: string) => {
    const query = `*[_type == "product" && references(*[_type == "productCategory" && slug.current == $slug][0]._id)]{_id, title, price, image}`;
    const products = await sanityFetch({ query: query, params: { slug } });
    return products.data as Product[];
  };
  
  export const getProductById = async (id: string) => {
    const query = `*[_type == "product" && _id == $id][0]`;
    const product = await sanityFetch({ query: query, params: { id } });
    return product.data as Product;
  };
  
  export const searchProducts = async (searchQuery: string) => {
    if (!searchQuery) return [];
    const query = `*[_type == "product" && (
      [title, description, category->title, category->slug.current] match $term
    )][0...48]{_id, title, price, image}`;

    const products = await sanityFetch({ query, params: { term: `${searchQuery}*` } });
    return products.data as Product[];
  };
  