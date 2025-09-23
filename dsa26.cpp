#include <bits/stdc++.h>
using namespace std;

int Long_cons_seq(vector<int> ar, int n)
{
    //Better soln: T.C. = O( log n )
    /*sort(ar.begin(), ar.end());    //O( log n )
    int count = 0;
    int maxi = INT_MIN;
    for (int i = 0; i < n; i+if (ar[i] == ar[i + 1] - 1)    //O(n)
        {+)
    {
           
            count++;
        }
        else          
        {
            count = 0;
        }
        maxi = max(maxi, count);
    }
    return maxi+1;*/

    //Optimal soln: //T.C. = O(3n)
    unordered_set <int> st;

    for(int i = 0; i < n; i++){
        st.insert(ar[i]);
    }

    int longest = 1;

    for(int it : st){
        if(st.find(it-1) == st.end()){
        int cnt = 1;
        int x = it;
        while(st.find(x+1) != st.end()){
            cnt += 1;
            x = x + 1;
        }
        longest = max(longest, cnt);
    }                              
    }
    return longest;
}
    int main()
    {
        vector<int> arry = {102, 4, 100, 1, 101, 3, 2, 1, 1};
        int n = arry.size();
                            
        int ans = Long_cons_seq(arry, n);
        cout << "The length of the longest consecutive sequence is : " << ans << endl;
        return 0;

    }
