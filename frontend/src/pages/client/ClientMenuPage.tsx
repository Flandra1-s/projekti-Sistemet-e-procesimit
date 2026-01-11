import { useQuery } from '@tanstack/react-query';
import { menuService } from '../../services/menuService';
import Table from '../../components/ui/Table';

export default function ClientMenuPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['menuItems'],
    queryFn: () => menuService.listMenuItems({ page_size: 100 }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-600">Loading menu...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Menu</h1>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <Table headers={['Item', 'Category', 'Price', 'Available']}>
          {!data || data.items.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                No menu items available
              </td>
            </tr>
          ) : (
            data.items
              .filter((item) => item.is_available)
              .map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${parseFloat(item.price).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {item.is_available ? (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Available
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                        Unavailable
                      </span>
                    )}
                  </td>
                </tr>
              ))
          )}
        </Table>
      </div>
    </div>
  );
}

