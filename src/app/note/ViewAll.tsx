import { View, Text } from 'react-native'
import React from 'react'

const ViewAll = () => {
  return (
    <View className='flex-1 items-center justify-center bg-light-bg dark:bg-dark-bg'>
      <Text className='text-light-text dark:text-dark-text font-plex-semibold text-lg'>
        ViewAll
      </Text>
    </View>
  )
}

export default ViewAll